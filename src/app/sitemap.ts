import type { MetadataRoute } from "next";
import { routes } from "@/data/routes";
import { abs } from "@/lib/site";

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();
  return [
    { url: abs("/"), lastModified: now, changeFrequency: "monthly", priority: 1 },
    { url: abs("/parcours"), lastModified: now, changeFrequency: "monthly", priority: 0.9 },
    { url: abs("/boussole"), lastModified: now, changeFrequency: "monthly", priority: 0.8 },
    ...routes.map((r) => ({
      url: abs(`/parcours/${r.slug}`),
      lastModified: now,
      changeFrequency: "monthly" as const,
      priority: 0.8,
    })),
  ];
}
