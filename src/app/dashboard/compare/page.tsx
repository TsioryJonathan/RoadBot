import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import {
  BulletList,
  Button,
  ChipList,
  EmptyState,
  Field,
  PageHeader,
  ProgressBar,
} from "@/components/ui";
import prisma from "@/lib/prisma";
import { requireUser } from "@/lib/session";
import { formatMonths } from "@/data/routes";
import { planProgress } from "@/lib/pacing";
import type { CareerSuggestion } from "@/lib/ai/schema";

export const metadata = { title: "Comparer" };

export default async function ComparePage({
  searchParams,
}: {
  searchParams: Promise<{ a?: string; b?: string }>;
}) {
  const session = await requireUser("/dashboard/compare");
  const { a, b } = await searchParams;
  const plans = await prisma.savedPlan.findMany({
    where: { userId: session.user.id },
    orderBy: { createdAt: "desc" },
    take: 100,
    select: {
      id: true,
      title: true,
      career: true,
      completed: true,
      startedAt: true,
    },
  });

  if (plans.length < 2) {
    return (
      <>
        <PageHeader title="Comparer" />
        <EmptyState
          title="Il te faut au moins deux parcours pour comparer."
          actions={
            <Button
              href="/dashboard/roadmap/new"
              iconEnd={<ArrowUpRight size={18} aria-hidden />}
            >
              Nouvelle analyse
            </Button>
          }
        />
      </>
    );
  }

  const A = plans.find((p) => p.id === a) ?? plans[0];
  const B = plans.find((p) => p.id === b && p.id !== A.id) ?? plans.find((p) => p.id !== A.id)!;

  const cols = [A, B].map((p) => {
    const career = p.career as unknown as CareerSuggestion;
    const done = planProgress(career.steps, p.completed, p.startedAt).done.length;
    return {
      id: p.id,
      title: p.title,
      career,
      months: planProgress(career.steps, [], null).remaining,
      done,
    };
  });
  const shorter =
    cols[0].months === cols[1].months
      ? -1
      : cols[0].months < cols[1].months
        ? 0
        : 1;

  const row = (
    label: string,
    cell: (c: (typeof cols)[number], i: number) => React.ReactNode,
  ) => (
    <tr>
      <th scope="row">{label}</th>
      {cols.map((c, i) => (
        <td key={c.id} data-label={c.title}>
          {cell(c, i)}
        </td>
      ))}
    </tr>
  );

  return (
    <>
      <PageHeader title="Comparer deux parcours" />
      <form method="get" action="/dashboard/compare" className="compare-form">
        <Field label="Parcours 1">
          <select name="a" defaultValue={A.id}>
            {plans.map((p) => (
              <option key={p.id} value={p.id}>
                {p.title}
              </option>
            ))}
          </select>
        </Field>
        <Field label="Parcours 2">
          <select name="b" defaultValue={B.id}>
            {plans.map((p) => (
              <option key={p.id} value={p.id}>
                {p.title}
              </option>
            ))}
          </select>
        </Field>
        <Button type="submit" size="sm">
          Comparer
        </Button>
      </form>

      <div className="compare-wrap">
        <table className="compare">
          <caption className="sr-only">Comparaison des deux parcours</caption>
          <thead>
            <tr>
              <td />
              {cols.map((c) => (
                <th key={c.id} scope="col">
                  <Link href={`/dashboard/my-roadmaps/${c.id}`}>{c.title}</Link>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {row("Durée estimée", (c, i) => (
              <>
                <span className="num">{formatMonths(c.months)}</span>
                {shorter === i && <span className="compare-badge">Plus court</span>}
              </>
            ))}
            {row("Étapes", (c) => <span className="num">{c.career.steps.length}</span>)}
            {row("Progression", (c) => (
              <div className="compare-prog">
                <ProgressBar
                  value={c.done}
                  max={c.career.steps.length}
                  label={`${c.done} étapes terminées sur ${c.career.steps.length}`}
                />
                <span className="num">
                  {c.done} / {c.career.steps.length}
                </span>
              </div>
            ))}
            {row("Diplôme réglementé", (c) => (c.career.regulated ? "Oui" : "Non"))}
            {row("Pourquoi toi", (c) => c.career.why ?? "—")}
            {row("Le métier", (c) => c.career.description.overview)}
            {row("Environnement", (c) => c.career.description.environment)}
            {row("Compétences", (c) =>
              c.career.description.skills.length ? (
                <ChipList items={c.career.description.skills} label="Compétences" />
              ) : (
                "—"
              ),
            )}
            {row("Prérequis", (c) =>
              c.career.prerequisites.length ? (
                <BulletList items={c.career.prerequisites} />
              ) : (
                "—"
              ),
            )}
            {row("Les étapes", (c) => (
              <ol className="compare-steps">
                {c.career.steps.map((s, i) => (
                  <li key={i}>
                    {s.title} <small>({s.duration})</small>
                  </li>
                ))}
              </ol>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
