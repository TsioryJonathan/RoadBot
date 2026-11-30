import { ImageResponse } from "next/og";

export const alt = "RoadBot — Trouve ta voie, trace la suite";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function Image() {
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
        <div style={{ display: "flex", fontSize: 44, fontWeight: 800 }}>
          roadbot<span style={{ color: "#ffcf1f" }}>.</span>
        </div>
        <div style={{ display: "flex", flexDirection: "column", fontSize: 168, fontWeight: 800, lineHeight: 0.86, letterSpacing: -8 }}>
          <span>Trouve</span>
          <span>
            ta <span style={{ color: "#ffcf1f", marginLeft: 36 }}>voie.</span>
          </span>
        </div>
        <div style={{ display: "flex", gap: 14, height: 22 }}>
          {[3, 1, 2, 4, 1].map((n, i) => (
            <div key={i} style={{ flexGrow: n, flexBasis: 0, background: "#ffcf1f" }} />
          ))}
        </div>
      </div>
    ),
    size,
  );
}
