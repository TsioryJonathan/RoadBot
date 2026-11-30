import Link from "next/link";
import { ArrowUpRight, Route as RouteIcon } from "lucide-react";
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
    return {
      id: p.id,
      title: p.title,
      career,
      done: done.length,
      total: career.steps.length,
      next,
      remaining,
    };
  });
  const doneSteps = plans.reduce((n, p) => n + p.done, 0);
  const allSteps = plans.reduce((n, p) => n + p.total, 0);
  const focus =
    plans.find((p) => p.next && p.done > 0) ?? plans.find((p) => p.next);

  return (
    <>
      <PageHeader
        title="La suite se dessine ici."
        actions={
          <Button
            href="/dashboard/roadmap/new"
            iconEnd={<ArrowUpRight size={18} aria-hidden />}
          >
            Nouvelle analyse
          </Button>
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
              <ArrowUpRight size={28} aria-hidden />
            </Link>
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
                    <span>
                      {p.next
                        ? `≈ ${formatMonths(Math.round(p.remaining * 10) / 10)} restants`
                        : "Terminé"}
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
