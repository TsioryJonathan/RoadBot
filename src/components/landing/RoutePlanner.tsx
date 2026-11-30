"use client";
import { useRef, useState } from "react";
import { ArrowRight } from "lucide-react";
import { Button, ChipList, StatRow } from "@/components/ui";
import { formatMonths, totalMonths, type Route } from "@/data/routes";

/** Live destination picker: the real route, each segment proportional to its duration. */
export default function RoutePlanner({ routes }: { routes: Route[] }) {
  const [slug, setSlug] = useState(routes[0].slug);
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);
  const route = routes.find((r) => r.slug === slug) ?? routes[0];

  function onKey(e: React.KeyboardEvent, i: number) {
    const step = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[
      e.key
    ];
    const next = step
      ? (i + step + routes.length) % routes.length
      : e.key === "Home"
        ? 0
        : e.key === "End"
          ? routes.length - 1
          : -1;
    if (next < 0) return;
    e.preventDefault();
    setSlug(routes[next].slug);
    tabs.current[next]?.focus();
  }

  return (
    <div style={{ "--accent": route.accent } as React.CSSProperties}>
      <div
        className="dest-tabs"
        role="tablist"
        aria-label="Choisis une destination"
      >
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
      >
        <div
          className="planner-side"
          key={`side-${route.slug}`}
          style={{ animation: "fade-up .5s var(--ease) both" }}
        >
          <h3 className="planner-title">{route.title}</h3>
          <p className="lead">{route.tagline}</p>
          <StatRow
            items={[
              {
                value: formatMonths(totalMonths(route)),
                label: "de route estimée",
              },
              { value: route.steps.length, label: "étapes" },
            ]}
          />
          <ChipList items={route.prerequisites} label="Prérequis" />
          <div className="actions">
            <Button
              href={`/parcours/${route.slug}`}
              iconEnd={<ArrowRight size={18} aria-hidden />}
            >
              Voir le parcours
            </Button>
          </div>
        </div>
        <div key={route.slug}>
          <div className="strip" aria-hidden="true">
            {route.steps.map((s, i) => (
              <i
                key={s.title}
                style={{ "--m": s.months, "--i": i } as React.CSSProperties}
              />
            ))}
          </div>
          <ol className="stations" aria-label={`Étapes : ${route.title}`}>
            {route.steps.map((s, i) => (
              <li
                className="station"
                key={s.title}
                style={{ "--i": i } as React.CSSProperties}
              >
                <span className="station-dot" aria-hidden="true" />
                <h4 className="h3">{s.title}</h4>
                <span className="time num">{s.duration}</span>
                <p>{s.description}</p>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </div>
  );
}
