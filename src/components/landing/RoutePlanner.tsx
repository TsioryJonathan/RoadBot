"use client";
import { useRef, useState } from "react";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { formatMonths, totalMonths, type Route } from "@/data/routes";

/** The live thing: choose a destination and see the real route, proportional to its time. */
export default function RoutePlanner({ routes }: { routes: Route[] }) {
  const [slug, setSlug] = useState(routes[0].slug);
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);
  const route = routes.find((r) => r.slug === slug) ?? routes[0];
  const idx = routes.findIndex((r) => r.slug === route.slug);

  function onKey(e: React.KeyboardEvent, i: number) {
    const next =
      e.key === "ArrowRight" || e.key === "ArrowDown"
        ? (i + 1) % routes.length
        : e.key === "ArrowLeft" || e.key === "ArrowUp"
          ? (i - 1 + routes.length) % routes.length
          : -1;
    if (next < 0) return;
    e.preventDefault();
    setSlug(routes[next].slug);
    tabs.current[next]?.focus();
  }

  return (
    <div style={{ "--accent": route.accent } as React.CSSProperties}>
      <div className="dest-tabs" role="tablist" aria-label="Choisis une destination">
        {routes.map((r, i) => (
          <button
            key={r.slug}
            ref={(el) => {
              tabs.current[i] = el;
            }}
            role="tab"
            id={`dest-${r.slug}`}
            aria-selected={r.slug === slug}
            aria-controls="dest-panel"
            tabIndex={r.slug === slug ? 0 : -1}
            className="dest"
            style={{ "--accent": r.accent } as React.CSSProperties}
            onClick={() => setSlug(r.slug)}
            onKeyDown={(e) => onKey(e, i)}
          >
            {r.short}
          </button>
        ))}
      </div>
      <div
        className="planner-body"
        role="tabpanel"
        id="dest-panel"
        aria-labelledby={`dest-${route.slug}`}
        key={route.slug}
      >
        <div>
          <h3 className="planner-title">{route.title}</h3>
          <p className="planner-lead">{route.tagline}</p>
          <div className="stat-row">
            <p className="stat">
              <b className="num">{formatMonths(totalMonths(route))}</b>
              <span>de la première étape au métier</span>
            </p>
            <p className="stat">
              <b className="num">{route.steps.length}</b>
              <span>étapes à franchir</span>
            </p>
          </div>
          <ul className="prereq" aria-label="Prérequis">
            {route.prerequisites.map((p) => (
              <li className="chip" key={p}>
                {p}
              </li>
            ))}
          </ul>
          <Link href={`/parcours/${route.slug}`} className="btn">
            Voir le parcours complet <ArrowUpRight size={18} aria-hidden />
          </Link>
        </div>
        <div>
          <div className="strip" aria-hidden="true">
            {route.steps.map((s, i) => (
              <i key={s.title} style={{ "--m": s.months, "--i": i } as React.CSSProperties} />
            ))}
          </div>
          <ol className="stations">
            {route.steps.map((s, i) => (
              <li className="station" key={s.title} style={{ "--i": i } as React.CSSProperties}>
                <span className="station-dot" aria-hidden="true" />
                <h4 className="h3" style={{ fontSize: "1.5rem" }}>
                  {s.title}
                </h4>
                <span className="time num">{s.duration}</span>
                <p>{s.description}</p>
              </li>
            ))}
          </ol>
          <p className="sr-only" aria-live="polite">
            Destination {idx + 1} sur {routes.length} : {route.title}
          </p>
        </div>
      </div>
    </div>
  );
}
