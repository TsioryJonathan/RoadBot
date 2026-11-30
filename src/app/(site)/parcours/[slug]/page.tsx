import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import {
  BulletList,
  Button,
  ChipList,
  Notice,
  PageHeader,
  ResourceList,
  StatRow,
} from "@/components/ui";
import PublicRoute from "@/components/route/PublicRoute";
import RouteMap from "@/components/route/RouteMap";
import JsonLd from "@/components/common/JsonLd";
import { formatMonths, routeBySlug, routes, totalMonths } from "@/data/routes";
import { abs, SITE_NAME } from "@/lib/site";

type Props = { params: Promise<{ slug: string }> };

export const dynamicParams = false;
export function generateStaticParams() {
  return routes.map((r) => ({ slug: r.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const route = routeBySlug((await params).slug);
  if (!route) return {};
  const name = route.title.replace(/^\p{Lu}(?=\p{Ll})/u, (c) =>
    c.toLowerCase(),
  );
  const title = `Devenir ${name} : parcours en ${route.steps.length} étapes`;
  const description = `${route.tagline} Durée : ${formatMonths(totalMonths(route))}. Prérequis, étapes et ressources gratuites pour devenir ${name}.`;
  return {
    title,
    description,
    alternates: { canonical: `/parcours/${route.slug}` },
    openGraph: {
      title,
      description,
      type: "article",
      url: `/parcours/${route.slug}`,
    },
  };
}

export default async function RoutePage({ params }: Props) {
  const route = routeBySlug((await params).slug);
  if (!route) notFound();
  const others = routes.filter((r) => r.slug !== route.slug).slice(0, 3);
  const url = abs(`/parcours/${route.slug}`);

  return (
    <article style={{ "--accent": route.accent } as React.CSSProperties}>
      <JsonLd
        data={[
          {
            "@context": "https://schema.org",
            "@type": "HowTo",
            name: `Devenir ${route.title.replace(/^\p{Lu}(?=\p{Ll})/u, (c) => c.toLowerCase())}`,
            description: route.description,
            inLanguage: "fr",
            totalTime: `P${Math.round(totalMonths(route))}M`,
            step: route.steps.map((s, i) => ({
              "@type": "HowToStep",
              position: i + 1,
              name: s.title,
              text: s.description,
              url: `${url}#etape-${i + 1}`,
            })),
          },
          {
            "@context": "https://schema.org",
            "@type": "BreadcrumbList",
            itemListElement: [
              {
                "@type": "ListItem",
                position: 1,
                name: SITE_NAME,
                item: abs("/"),
              },
              {
                "@type": "ListItem",
                position: 2,
                name: "Parcours",
                item: abs("/parcours"),
              },
              {
                "@type": "ListItem",
                position: 3,
                name: route.title,
                item: url,
              },
            ],
          },
        ]}
      />
      <div className="shell route-hero">
        <PageHeader
          crumbs={[
            { href: "/parcours", label: "Parcours" },
            { label: route.domain },
          ]}
          title={route.title}
          lead={route.tagline}
        >
          <StatRow
            items={[
              {
                value: formatMonths(totalMonths(route)),
                label: "de formation estimée",
              },
              { value: route.steps.length, label: "étapes" },
              { value: route.domain, label: "domaine" },
            ]}
          />
        </PageHeader>
        <RouteMap
          seed={route.slug}
          steps={route.steps}
          progressKey={`rb:done:${route.slug}`}
        />
      </div>

      <section className="shell about-grid" aria-label="Le métier">
        <div data-reveal>
          <h2 className="h3">Pour qui ?</h2>
          <p className="muted">{route.forWho}</p>
        </div>
        <div data-reveal>
          <h2 className="h3">Au quotidien</h2>
          <BulletList items={route.day} />
        </div>
        <div data-reveal>
          <h2 className="h3">Pour démarrer</h2>
          <ChipList items={route.prerequisites} label="Prérequis" />
        </div>
      </section>

      <section className="shell route-section" aria-labelledby="steps-title">
        <h2 className="h2" id="steps-title">
          La route, étape par étape.
        </h2>
        <PublicRoute route={route} />
      </section>

      <section
        className="shell route-section route-section--end"
        aria-labelledby="res-title"
      >
        <h2 className="h3" id="res-title" data-reveal>
          Les ressources pour commencer
        </h2>
        <ResourceList items={route.resources} />
        {route.regulated && (
          <Notice>
            Profession réglementée : les diplômes et conditions d’exercice
            dépendent de ton pays. Renseigne-toi auprès des autorités
            compétentes.
          </Notice>
        )}
        <p className="help">
          Durées indicatives, selon ton niveau et ton rythme. Aucune garantie
          d’emploi.
        </p>
      </section>

      <section className="band" aria-labelledby="adapt-title">
        <div className="shell section band-inner">
          <div data-reveal>
            <h2 id="adapt-title">Ce parcours n’est qu’un exemple.</h2>
            <p>
              Réponds à quelques questions : on propose quatre pistes et un plan
              adaptés à ton profil.
            </p>
            <Button
              href="/dashboard/roadmap/new"
              variant="dark"
              iconEnd={<ArrowUpRight size={18} aria-hidden />}
            >
              Adapter à mon profil
            </Button>
          </div>
        </div>
      </section>

      <section className="shell section" aria-labelledby="more-title">
        <h2 className="h3 more-title" id="more-title">
          D’autres routes
        </h2>
        <div className="careers">
          {others.map((r) => (
            <Link
              key={r.slug}
              href={`/parcours/${r.slug}`}
              className="career-row"
              style={{ "--accent": r.accent } as React.CSSProperties}
            >
              <h3>{r.short}</h3>
              <p className="career-meta">
                <b className="num">{formatMonths(totalMonths(r))}</b>
                {r.domain}
              </p>
              <span className="career-arrow" aria-hidden="true">
                <ArrowUpRight size={24} />
              </span>
            </Link>
          ))}
        </div>
      </section>
    </article>
  );
}
