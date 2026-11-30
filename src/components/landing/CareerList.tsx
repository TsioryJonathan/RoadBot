import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { formatMonths, routes, totalMonths } from "@/data/routes";

export default function CareerList() {
  return (
    <div className="careers">
      {routes.map((r) => (
        <Link
          key={r.slug}
          href={`/parcours/${r.slug}`}
          className="career-row"
          style={{ "--accent": r.accent } as React.CSSProperties}
          data-reveal
        >
          <h3>{r.short}</h3>
          <p className="career-meta">
            <b className="num">{formatMonths(totalMonths(r))}</b>
            {r.domain} · {r.steps.length} étapes
          </p>
          <span className="career-arrow" aria-hidden="true">
            <ArrowRight size={24} />
          </span>
        </Link>
      ))}
    </div>
  );
}
