import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getSharedPlan } from "@/lib/shared-plan";
import {
  BulletList,
  Button,
  ChipList,
  PageHeader,
  ResourceList,
  StatRow,
} from "@/components/ui";
import RouteMap from "@/components/route/RouteMap";
import RouteTimeline from "@/components/route/RouteTimeline";
import ProgressRing from "@/components/route/ProgressRing";

export const dynamic = "force-dynamic";

type Props = { params: Promise<{ token: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { token } = await params;
  const plan = await getSharedPlan(token);
  const robots = { index: false, follow: false };
  if (!plan) return { robots };
  return {
    title: `${plan.title} · parcours partagé`,
    description: plan.career.description.overview,
    robots,
  };
}

export default async function SharedPlanPage({ params }: Props) {
  const { token } = await params;
  const plan = await getSharedPlan(token);
  if (!plan) notFound();
  const { career, completed } = plan;
  const n = career.steps.length;

  return (
    <article>
      <div className="shell route-hero">
        <PageHeader
          crumbs={[{ href: "/parcours", label: "Parcours" }, { label: "Partagé" }]}
          title={plan.title}
          lead={career.description.overview}
        >
          <StatRow
            items={[
              { value: career.duration, label: "de formation estimée" },
              { value: String(n), label: "étapes" },
              { value: `${completed.length}/${n}`, label: "étapes franchies" },
            ]}
          />
        </PageHeader>
        <RouteMap seed={token} steps={career.steps} done={completed} />
      </div>

      <div className="shell route-layout">
        <RouteTimeline steps={career.steps} completed={completed} readOnly />
        <aside className="route-aside" aria-label="Progression">
          <ProgressRing done={completed.length} total={n} />
        </aside>
      </div>

      <div className="shell">
        <section className="plan-extra" aria-label="Détails du métier">
          <div>
            <h2 className="h3">Le métier</h2>
            <p className="muted">{career.description.environment}</p>
            <BulletList
              items={[
                ...career.description.missions,
                ...career.description.responsibilities,
              ]}
            />
          </div>
          <div>
            <h2 className="h3">Compétences et prérequis</h2>
            <ChipList
              items={[...career.description.skills, ...career.prerequisites]}
              label="Compétences et prérequis"
            />
            <p className="muted">{career.salary}</p>
          </div>
          <div>
            <h2 className="h3">Pour aller plus loin</h2>
            <ResourceList items={career.resources} />
          </div>
        </section>

        <section className="share-cta" aria-label="Commencer">
          <h2 className="h3">Toi aussi, trace ta route.</h2>
          <div className="share-cta-actions">
            <Button href="/boussole">Trouver ma voie</Button>
            <Button href="/parcours" variant="ghost">
              Voir les parcours
            </Button>
          </div>
        </section>
      </div>
    </article>
  );
}
