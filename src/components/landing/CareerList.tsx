import Link from "next/link";
import { ArrowRight } from "lucide-react";
import {
  formatMonths,
  routes as allRoutes,
  totalMonths,
  type Route,
} from "@/data/routes";

/** Reusable list of route rows; pass a subset to show related routes. */
export default function CareerList({
  routes = allRoutes,
  headingLevel = 3,
}: {
  routes?: Route[];
  headingLevel?: 2 | 3;
}) {
  const H = `h${headingLevel}` as "h2" | "h3";
  return (
    <ul className="careers">
      {routes.map((r) => (
        <li key={r.slug} data-reveal>
          <Link
            href={`/parcours/${r.slug}`}
            className="career-row"
            style={{ "--accent": r.accent } as React.CSSProperties}
          >
            <H>
              {r.short}
              <span className="tagline">{r.tagline}</span>
            </H>
            <p className="career-meta">
              <b className="num">{formatMonths(totalMonths(r))}</b>
              {r.domain} · {r.steps.length} étapes
            </p>
            <span className="career-arrow" aria-hidden="true">
              <ArrowRight size={22} />
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
