import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "RoadBot",
    short_name: "RoadBot",
    description: "Trouve ta voie, trace la suite.",
    start_url: "/",
    display: "standalone",
    background_color: "#0c0d0b",
    theme_color: "#0c0d0b",
    lang: "fr",
    icons: [{ src: "/icon.svg", sizes: "any", type: "image/svg+xml" }],
  };
}
