import { countryByCode, jobSearchUrl, searchTerm } from "@/data/countries";

// Adzuna country sites used in this app. Unsupported codes simply fall back to the search link.
const ADZUNA = new Set(["fr", "be", "ch", "ca"]);

export type Offer = { title: string; company?: string; location?: string; url: string };
export type JobMarket = {
  /** Keyless search link, always available. */
  searchUrl: string;
  countryName: string | null;
  /** Live data, only when Adzuna is configured and supports the country. */
  live: null | {
    count: number | null;
    meanSalary: number | null;
    currency: string;
    offers: Offer[];
    attributionUrl: string;
  };
};

const str = (v: unknown, max = 160) =>
  typeof v === "string" && v.trim() ? v.trim().slice(0, max) : undefined;
const num = (v: unknown) =>
  typeof v === "number" && Number.isFinite(v) && v > 0 ? v : null;

/** Parse an Adzuna search response defensively: unknown shapes yield nothing, never a crash. */
export function parseAdzuna(value: unknown): Omit<NonNullable<JobMarket["live"]>, "currency" | "attributionUrl"> | null {
  if (!value || typeof value !== "object") return null;
  const v = value as Record<string, unknown>;
  const results = Array.isArray(v.results) ? v.results : [];
  const offers: Offer[] = results.slice(0, 3).flatMap((r) => {
    if (!r || typeof r !== "object") return [];
    const o = r as Record<string, unknown>;
    const title = str(o.title);
    const url = str(o.redirect_url, 2000);
    if (!title || !url || !/^https:\/\//.test(url)) return [];
    return [{
      title: title.replace(/<[^>]+>/g, ""),
      company: str((o.company as Record<string, unknown> | undefined)?.display_name),
      location: str((o.location as Record<string, unknown> | undefined)?.display_name),
      url,
    }];
  });
  const count = num(v.count);
  const meanSalary = num(v.mean);
  if (!offers.length && count === null) return null;
  return { count, meanSalary: meanSalary && Math.round(meanSalary), offers };
}

export async function getJobMarket(title: string, countryCode?: string | null): Promise<JobMarket> {
  const country = countryByCode(countryCode);
  const base: JobMarket = {
    searchUrl: jobSearchUrl(title, country?.code),
    countryName: country?.name ?? null,
    live: null,
  };
  const id = process.env.ADZUNA_APP_ID;
  const key = process.env.ADZUNA_APP_KEY;
  if (!id || !key || !country || !ADZUNA.has(country.code)) return base;
  const params = new URLSearchParams({
    app_id: id,
    app_key: key,
    what: searchTerm(title),
    results_per_page: "3",
    "content-type": "application/json",
  });
  try {
    const res = await fetch(
      `https://api.adzuna.com/v1/api/jobs/${country.code}/search/1?${params}`,
      // One request per job title and country per day, shared by all users.
      { next: { revalidate: 86_400 }, signal: AbortSignal.timeout(5000) },
    );
    if (!res.ok) {
      console.warn(`Adzuna ${country.code}: HTTP ${res.status}`);
      return base;
    }
    const parsed = parseAdzuna(await res.json());
    if (!parsed) return base;
    return {
      ...base,
      live: { ...parsed, currency: country.currency, attributionUrl: `https://www.adzuna.${country.code}/` },
    };
  } catch (error) {
    console.warn(`Adzuna ${country.code}:`, error instanceof Error ? error.name : "error");
    return base;
  }
}
