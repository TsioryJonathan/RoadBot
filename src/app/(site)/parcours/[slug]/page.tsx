import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import { ArrowUpRight, TriangleAlert } from "lucide-react";
import PublicRoute from "@/components/route/PublicRoute";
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
  const title = `Devenir ${route.title.toLowerCase()} : parcours en ${route.steps.length} étapes`;
  const description = `${route.tagline} Durée : ${formatMonths(totalMonths(route))}. Prérequis, étapes et ressources gratuites pour devenir ${route.title.toLowerCase()}.`;
  return {
    title,
    description,
    alternates: { canonical: `/parcours/${route.slug}` },
    openGraph: { title, description, type: "article", url: `/parcours/${route.slug}` },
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
            name: `Devenir ${route.title.toLowerCase()}`,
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
              { "@type": "ListItem", position: 1, name: SITE_NAME, item: abs("/") },
              { "@type": "ListItem", position: 2, name: "Parcours", item: abs("/parcours") },
              { "@type": "ListItem", position: 3, name: route.title, item: url },
            ],
          },
        ]}
      />
      <header className="page-head shell">
        <nav aria-label="Fil d’Ariane" className="crumbs">
          <Link href="/parcours">Parcours</Link>
          <span aria-hidden="true">/</span>
          <span aria-current="page">{route.domain}</span>
        </nav>
        <h1 className="display-sm">{route.title}</h1>
        <p className="lead">{route.tagline}</p>
        <ul className="meta-row">
          <li>
            <b className="num">{formatMonths(totalMonths(route))}</b>
            <span>de formation estimée</span>
          </li>
          <li>
            <b className="num">{route.steps.length}</b>
            <span>étapes</span>
          </li>
          <li>
            <b>{route.domain}</b>
            <span>domaine</span>
          </li>
        </ul>
      </header>

      <section className="shell about-grid" aria-label="Le métier">
        <div data-reveal>
          <h2 className="h3">Pour qui ?</h2>
          <p className="lead">{route.forWho}</p>
        </div>
        <div data-reveal>
          <h2 className="h3">Au quotidien</h2>
          <ul className="day-list">
            {route.day.map((d) => (
              <li key={d}>{d}</li>
            ))}
          </ul>
        </div>
        <div data-reveal>
          <h2 className="h3">Pour démarrer</h2>
          <ul className="prereq">
            {route.prerequisites.map((p) => (
              <li className="chip" key={p}>
                {p}
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="shell route-section" aria-labelledby="steps-title">
        <h2 className="h2" id="steps-title">
          La route, étape par étape.
        </h2>
        <PublicRoute route={route} />
      </section>

      <section className="shell" aria-labelledby="res-title" style={{ paddingBottom: "var(--section)" }}>
        <h2 className="h3" id="res-title" data-reveal>
          Les ressources pour commencer
        </h2>
        <ul className="res-grid">
          {route.resources.map((r) => (
            <li key={r.href} data-reveal>
              <a href={r.href} target="_blank" rel="noopener noreferrer" className="res-link">
                <span>{r.name}</span>
                <ArrowUpRight size={22} aria-hidden />
                <span className="sr-only"> (nouvel onglet)</span>
              </a>
            </li>
          ))}
        </ul>
        {route.regulated && (
          <p className="notice" role="note">
            <TriangleAlert size={20} aria-hidden /> Profession réglementée : les diplômes et conditions
            d’exercice dépendent de ton pays. Renseigne-toi auprès des autorités compétentes.
          </p>
        )}
        <p className="help">
          Durées indicatives, selon ton niveau et ton rythme. Aucune garantie d’emploi.
        </p>
      </section>

      <section className="band" aria-labelledby="adapt-title">
        <div className="shell section band-inner">
          <div data-reveal>
            <h2 id="adapt-title">Ce parcours n’est qu’un exemple.</h2>
            <p>Réponds à quelques questions : on propose quatre pistes et un plan adaptés à ton profil.</p>
            <Link href="/dashboard/roadmap/new" className="btn btn--dark">
              Adapter à mon profil <ArrowUpRight size={18} aria-hidden />
            </Link>
          </div>
        </div>
      </section>

      <section className="shell section" aria-labelledby="more-title">
        <h2 className="h3" id="more-title" style={{ marginBottom: 32 }}>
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
