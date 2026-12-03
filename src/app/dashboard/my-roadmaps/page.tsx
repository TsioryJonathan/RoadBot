import Link from "next/link";
import { ArrowUpRight, Columns2, Route as RouteIcon } from "lucide-react";
import {
  Button,
  EmptyState,
  PageHeader,
  ProgressBar,
  StatRow,
} from "@/components/ui";
import prisma from "@/lib/prisma";
import { requireUser } from "@/lib/session";
import { formatMonths } from "@/data/routes";
import { fmtDay, planProgress } from "@/lib/pacing";
import type { CareerSuggestion } from "@/lib/ai/schema";

export const metadata = { title: "Mes parcours" };

export default async function MyRoadmaps() {
  const session = await requireUser("/dashboard/my-roadmaps");
  const rows = await prisma.savedPlan.findMany({
    where: { userId: session.user.id },
    orderBy: { createdAt: "desc" },
    take: 100,
  });
  const now = new Date();
  const plans = rows.map((row) => {
    const career = row.career as unknown as CareerSuggestion;
    const p = planProgress(career.steps, row.completed, row.startedAt, now);
    return {
      id: row.id,
      title: row.title,
      career,
      p,
      done: p.done.length,
      total: career.steps.length,
      next: p.nextIndex >= 0 ? career.steps[p.nextIndex] : undefined,
    };
  });
  const doneSteps = plans.reduce((n, x) => n + x.done, 0);
  const allSteps = plans.reduce((n, x) => n + x.total, 0);
  const totalOverdue = plans.reduce((n, x) => n + x.p.overdue, 0);
  const focus =
    plans.find((x) => x.next && x.p.overdue > 0) ??
    plans
      .filter((x) => x.next && x.p.nextDue)
      .sort((a, b) => a.p.nextDue!.getTime() - b.p.nextDue!.getTime())[0] ??
    plans.find((x) => x.next && x.done > 0) ??
    plans.find((x) => x.next);

  const upcoming = plans
    .flatMap((x) =>
      (x.p.milestones ?? []).flatMap((m, i) =>
        x.p.done.includes(i)
          ? []
          : [
              {
                key: `${x.id}-${i}`,
                id: x.id,
                plan: x.title,
                title: m.title,
                end: m.end,
                late: m.end < now,
              },
            ],
      ),
    )
    .sort(
      (a, b) =>
        Number(b.late) - Number(a.late) || a.end.getTime() - b.end.getTime(),
    )
    .slice(0, 4);
  const hasStart = plans.some((x) => x.p.milestones);

  return (
    <>
      <PageHeader
        title="La suite se dessine ici."
        actions={
          <>
            {plans.length >= 2 && (
              <Button
                href="/dashboard/compare"
                variant="ghost"
                icon={<Columns2 size={18} aria-hidden />}
              >
                Comparer
              </Button>
            )}
            <Button
              href="/dashboard/roadmap/new"
              iconEnd={<ArrowUpRight size={18} aria-hidden />}
            >
              Nouvelle analyse
            </Button>
          </>
        }
      >
        {plans.length > 0 && (
          <StatRow
            items={[
              { value: plans.length, label: "parcours" },
              {
                value: `${doneSteps} / ${allSteps}`,
                label: "étapes franchies",
              },
              ...(totalOverdue > 0
                ? [{ value: totalOverdue, label: "en retard" }]
                : []),
            ]}
          />
        )}
      </PageHeader>

      {plans.length === 0 ? (
        <EmptyState
          icon={<RouteIcon size={40} aria-hidden />}
          title="Tout commence par une piste."
          actions={
            <>
              <Button
                href="/dashboard/roadmap/new"
                iconEnd={<ArrowUpRight size={18} aria-hidden />}
              >
                Trouver ma voie
              </Button>
              <Button href="/parcours" variant="ghost">
                Voir les parcours
              </Button>
            </>
          }
        >
          Réponds aux questions pour découvrir quatre métiers qui te
          ressemblent, ou explore un parcours tout prêt.
        </EmptyState>
      ) : (
        <div className="ws-stack">
          {focus?.next && (
            <Link
              href={`/dashboard/my-roadmaps/${focus.id}`}
              className="focus-card"
              data-reveal
            >
              <span className="muted">Ta prochaine étape</span>
              <strong>{focus.next.title}</strong>
              <span className="muted">
                {focus.title} · {focus.next.duration}
              </span>
              <span
                className={`focus-status${focus.p.overdue > 0 ? " is-late" : ""}`}
              >
                {focus.p.overdue > 0 && focus.p.nextDue
                  ? `En retard · prévue le ${fmtDay(focus.p.nextDue)}`
                  : focus.p.nextDue
                    ? `À terminer d’ici le ${fmtDay(focus.p.nextDue)}`
                    : "Fixe une date de départ pour voir tes échéances"}
              </span>
              <ArrowUpRight size={28} aria-hidden />
            </Link>
          )}
          {hasStart && upcoming.length > 0 && (
            <section className="upcoming" aria-labelledby="upcoming-title">
              <h2 className="h3" id="upcoming-title">
                À venir
              </h2>
              <ul className="upcoming-list">
                {upcoming.map((u) => (
                  <li key={u.key}>
                    <Link
                      href={`/dashboard/my-roadmaps/${u.id}`}
                      className={`upcoming-item${u.late ? " is-late" : ""}`}
                    >
                      <span className="upcoming-date num">
                        {fmtDay(u.end)}
                        {u.late && <b> · En retard</b>}
                      </span>
                      <strong>{u.title}</strong>
                      <span className="muted">{u.plan}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          )}
          <ul className="plan-grid">
            {plans.map((p) => (
              <li key={p.id}>
                <Link
                  href={`/dashboard/my-roadmaps/${p.id}`}
                  className="plan-card"
                  data-reveal
                >
                  <h2 className="h3">{p.title}</h2>
                  <p className="muted clamp-3">
                    {p.career.description.overview}
                  </p>
                  <ProgressBar
                    value={p.done}
                    max={p.total}
                    label={`${p.done} étapes terminées sur ${p.total}`}
                  />
                  <p className="plan-foot num">
                    <span>
                      {p.done} / {p.total} étapes
                    </span>
                    <span className={p.p.overdue > 0 ? "is-late" : undefined}>
                      {!p.next
                        ? "Terminé"
                        : p.p.overdue > 0
                          ? `${p.p.overdue} en retard`
                          : p.p.nextDue
                            ? `Prochaine échéance : ${fmtDay(p.p.nextDue)}`
                            : `≈ ${formatMonths(p.p.remaining)} restants`}
                    </span>
                  </p>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      )}
    </>
  );
}
