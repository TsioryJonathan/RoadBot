import Link from "next/link";
import { ArrowUpRight, Route as RouteIcon } from "lucide-react";
import prisma from "@/lib/prisma";
import { requireUser } from "@/lib/session";
import { formatMonths } from "@/data/routes";
import { parseMonths } from "@/lib/pacing";
import type { CareerSuggestion } from "@/lib/ai/schema";

export const metadata = { title: "Mes parcours" };

export default async function MyRoadmaps() {
  const session = await requireUser("/dashboard/my-roadmaps");
  const rows = await prisma.savedPlan.findMany({
    where: { userId: session.user.id },
    orderBy: { createdAt: "desc" },
    take: 100,
  });
  const plans = rows.map((p) => {
    const career = p.career as unknown as CareerSuggestion;
    const done = p.completed.filter((i) => i < career.steps.length);
    const next = career.steps.find((_, i) => !done.includes(i));
    const remaining = career.steps.reduce(
      (n, s, i) => (done.includes(i) ? n : n + parseMonths(s.duration)),
      0,
    );
    return { id: p.id, title: p.title, career, done: done.length, total: career.steps.length, next, remaining };
  });
  const doneSteps = plans.reduce((n, p) => n + p.done, 0);
  const allSteps = plans.reduce((n, p) => n + p.total, 0);
  const focus = plans.find((p) => p.next && p.done > 0) ?? plans.find((p) => p.next);

  return (
    <>
      <header className="ws-head">
        <div>
          <h1 className="display-sm">La suite se dessine ici.</h1>
          {plans.length > 0 && (
            <p className="lead dim num" style={{ marginTop: 16 }}>
              {plans.length} parcours · {doneSteps} / {allSteps} étapes franchies
            </p>
          )}
        </div>
        <Link href="/dashboard/roadmap/new" className="btn">
          Nouvelle analyse <ArrowUpRight size={18} aria-hidden />
        </Link>
      </header>

      {plans.length === 0 ? (
        <section className="empty" data-ui>
          <RouteIcon size={40} aria-hidden />
          <h2 className="h3">Tout commence par une piste.</h2>
          <p className="dim">
            Réponds aux questions pour découvrir quatre métiers qui te ressemblent, ou explore un parcours
            tout prêt.
          </p>
          <div className="hero-actions" style={{ justifyContent: "center" }}>
            <Link href="/dashboard/roadmap/new" className="btn">
              Trouver ma voie <ArrowUpRight size={18} aria-hidden />
            </Link>
            <Link href="/parcours" className="btn btn--ghost">
              Voir les parcours
            </Link>
          </div>
        </section>
      ) : (
        <>
          {focus?.next && (
            <Link href={`/dashboard/my-roadmaps/${focus.id}`} className="focus-card" data-reveal>
              <span className="dim">Ta prochaine étape</span>
              <strong>{focus.next.title}</strong>
              <span className="dim">
                {focus.title} · {focus.next.duration}
              </span>
              <ArrowUpRight size={28} aria-hidden />
            </Link>
          )}
          <ul className="plan-grid">
            {plans.map((p) => (
              <li key={p.id}>
                <Link href={`/dashboard/my-roadmaps/${p.id}`} className="plan-card" data-reveal>
                  <h2>{p.title}</h2>
                  <p className="dim clamp-3">{p.career.description.overview}</p>
                  <div
                    className="bar"
                    role="img"
                    aria-label={`${p.done} étapes terminées sur ${p.total}`}
                  >
                    <i style={{ width: `${(p.done / p.total) * 100}%` }} />
                  </div>
                  <p className="plan-foot num">
                    <span>
                      {p.done} / {p.total} étapes
                    </span>
                    <span>
                      {p.next ? `≈ ${formatMonths(Math.round(p.remaining * 10) / 10)} restants` : "Terminé"}
                    </span>
                  </p>
                </Link>
              </li>
            ))}
          </ul>
        </>
      )}
    </>
  );
}
