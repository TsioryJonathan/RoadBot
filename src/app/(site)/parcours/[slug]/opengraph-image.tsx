import { ImageResponse } from "next/og";
import { formatMonths, routeBySlug, routes, totalMonths } from "@/data/routes";

export const alt = "Parcours RoadBot";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export function generateStaticParams() {
  return routes.map((r) => ({ slug: r.slug }));
}

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const route = routeBySlug((await params).slug);
  const title = route?.title ?? "Parcours";
  const accent = route?.accent ?? "#ffcf1f";
  const steps = route?.steps ?? [];
  const total = route ? totalMonths(route) : 1;
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          background: "#0c0d0b",
          color: "#f3efe4",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: 72,
          fontFamily: "sans-serif",
        }}
      >
        <div style={{ display: "flex", fontSize: 40, fontWeight: 800 }}>
          roadbot<span style={{ color: "#ffcf1f" }}>.</span>
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 28 }}>
          <div style={{ fontSize: 112, fontWeight: 800, lineHeight: 0.95, letterSpacing: -4, display: "flex" }}>
            {title}
          </div>
          <div style={{ fontSize: 36, color: "#b4b3a6", display: "flex" }}>
            {route ? `${steps.length} étapes · ${formatMonths(total)} de route` : ""}
          </div>
        </div>
        <div style={{ display: "flex", gap: 8, height: 22 }}>
          {steps.map((s) => (
            <div key={s.title} style={{ flexGrow: s.months, flexBasis: 0, background: accent, minWidth: 12 }} />
          ))}
        </div>
      </div>
    ),
    size,
  );
}
