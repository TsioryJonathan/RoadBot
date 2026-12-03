import { createHmac, timingSafeEqual } from "node:crypto";
import { fmtDay, planProgress } from "@/lib/pacing";
import { actionEmail } from "@/lib/email-templates";

export type DigestPlan = {
  title: string;
  steps: { title: string; duration: string }[];
  completed: number[];
  startedAt: Date | null;
};

/** Signed, non-expiring unsubscribe token: HMAC(userId) with the auth secret. */
export function unsubscribeToken(userId: string, secret: string) {
  return createHmac("sha256", `${secret}:digest-unsubscribe`)
    .update(userId)
    .digest("base64url");
}
export function verifyUnsubscribeToken(
  userId: string,
  token: string,
  secret: string,
) {
  const expected = Buffer.from(unsubscribeToken(userId, secret));
  const given = Buffer.from(token);
  return given.length === expected.length && timingSafeEqual(given, expected);
}

/**
 * Weekly recap for one user, or null when nothing is open (no email then).
 * Late plans first, then the nearest deadline; at most three plans.
 */
export function buildDigest(opts: {
  name: string;
  plans: DigestPlan[];
  dashboardUrl: string;
  unsubscribeUrl: string;
  now?: Date;
}) {
  const now = opts.now ?? new Date();
  const open = opts.plans
    .map((plan) => ({ plan, p: planProgress(plan.steps, plan.completed, plan.startedAt, now) }))
    .filter((x) => x.p.nextIndex >= 0)
    .sort(
      (a, b) =>
        Number(b.p.overdue > 0) - Number(a.p.overdue > 0) ||
        (a.p.nextDue?.getTime() ?? Infinity) - (b.p.nextDue?.getTime() ?? Infinity),
    );
  if (!open.length) return null;

  const late = open.reduce((n, x) => n + x.p.overdue, 0);
  const first = open[0];
  const nextTitle = first.plan.steps[first.p.nextIndex].title;
  const subject =
    late > 0
      ? `${late} étape${late > 1 ? "s" : ""} en retard : on s’y remet ?`
      : `Cette semaine : ${nextTitle}`;

  const blocks = open.slice(0, 3).map(({ plan, p }) => {
    const step = plan.steps[p.nextIndex];
    const when =
      p.overdue > 0 && p.nextDue
        ? `En retard : prévue le ${fmtDay(p.nextDue)}`
        : p.nextDue
          ? `À terminer d’ici le ${fmtDay(p.nextDue)}`
          : "Fixe une date de départ pour voir tes échéances.";
    return {
      heading: plan.title,
      lines: [
        `Prochaine étape : ${step.title} (${step.duration})`,
        when,
        `${p.done.length} / ${plan.steps.length} étapes franchies`,
      ],
    };
  });
  const more = open.length - blocks.length;

  return {
    subject,
    ...actionEmail({
      title: `Bonjour ${opts.name}, voici ta semaine.`,
      intro:
        late > 0
          ? "Quelques étapes ont pris du retard. Ce n’est pas grave : une petite avancée cette semaine suffit à relancer la route."
          : "Une étape à la fois. Voici où tu en es.",
      blocks,
      action: "Ouvrir mon espace",
      url: opts.dashboardUrl,
      outro:
        more > 0
          ? `Et ${more} autre${more > 1 ? "s" : ""} parcours t’attend${more > 1 ? "ent" : ""} dans ton espace.`
          : "Coche une étape dès qu’elle est faite : ton récap s’adapte.",
      footer: {
        text: "Tu reçois ce récap une fois par semaine.",
        link: { label: "Se désabonner", url: opts.unsubscribeUrl },
      },
    }),
  };
}
