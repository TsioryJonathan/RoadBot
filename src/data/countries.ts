// Countries offered in the survey. Every link here was checked to resolve (2026-12-03).
// Countries without verified official sites fall back to generic resources.

export type Situation = "student" | "professional";
export type Resource = { name: string; href: string };
export type Country = {
  code: string;
  /** Name shown in the survey and sent to the AI. */
  name: string;
  currency: string;
  resources?: (q: string, situation: Situation) => Resource[];
};

export const COUNTRIES: Country[] = [
  {
    code: "fr",
    name: "France",
    currency: "EUR",
    resources: (q, situation) => [
      { name: "Fiche métier Onisep", href: `https://www.onisep.fr/recherche?context=metier&text=${q}` },
      { name: "Métiers et débouchés, France Travail", href: "https://candidat.francetravail.fr/metierscope/" },
      situation === "professional"
        ? { name: "Financer une formation (CPF)", href: "https://www.moncompteformation.gouv.fr/" }
        : { name: "S’orienter avec le CIDJ", href: "https://www.cidj.com/s-orienter/metiers" },
    ],
  },
  {
    code: "be",
    name: "Belgique",
    currency: "EUR",
    resources: () => [
      { name: "Métiers et formations, Le Forem (Wallonie)", href: "https://www.leforem.be/" },
      { name: "Emploi et formation, Actiris (Bruxelles)", href: "https://www.actiris.brussels/" },
    ],
  },
  {
    code: "ch",
    name: "Suisse",
    currency: "CHF",
    resources: () => [
      { name: "Professions et formations, orientation.ch", href: "https://www.orientation.ch/" },
    ],
  },
  {
    code: "ca",
    name: "Canada",
    currency: "CAD",
    resources: () => [
      { name: "Explorer les carrières, Guichet-Emplois", href: "https://www.guichetemplois.gc.ca/" },
      { name: "Emploi et formation, Québec.ca", href: "https://www.quebec.ca/emploi" },
    ],
  },
  {
    code: "lu",
    name: "Luxembourg",
    currency: "EUR",
    resources: () => [
      { name: "Maison de l’orientation", href: "https://maison-orientation.public.lu/" },
      { name: "Emploi et formation, ADEM", href: "https://adem.public.lu/" },
    ],
  },
  { code: "mg", name: "Madagascar", currency: "MGA" },
  { code: "sn", name: "Sénégal", currency: "XOF" },
  { code: "ci", name: "Côte d’Ivoire", currency: "XOF" },
  { code: "cm", name: "Cameroun", currency: "XAF" },
  { code: "ma", name: "Maroc", currency: "MAD" },
  { code: "tn", name: "Tunisie", currency: "TND" },
  { code: "dz", name: "Algérie", currency: "DZD" },
];
export const OTHER_COUNTRY = "Autre pays";

export const countryByName = (name: unknown) =>
  COUNTRIES.find((c) => c.name === name) ?? null;
export const countryByCode = (code: unknown) =>
  COUNTRIES.find((c) => c.code === code) ?? null;

/** Job title as a search query: first variant only, no parentheses ("Développeur web / Développeuse web (H/F)"). */
export const searchTerm = (title: string) =>
  title.split(/[/|]/)[0].replace(/\([^)]*\)/g, "").replace(/\s+/g, " ").trim().slice(0, 80);

/** Keyless job search that works for every country. */
export function jobSearchUrl(title: string, countryCode?: string | null) {
  const country = countryByCode(countryCode);
  const params = new URLSearchParams({ keywords: searchTerm(title) });
  if (country) params.set("location", country.name);
  return `https://www.linkedin.com/jobs/search/?${params}`;
}

/** Curated, verified links for a career: the model never writes URLs. */
export function resourcesFor(title: string, situation: Situation, countryCode?: string | null): Resource[] {
  const q = encodeURIComponent(searchTerm(title));
  const country = countryByCode(countryCode);
  if (country?.resources) return country.resources(q, situation);
  // Generic: a francophone career sheet plus live offers in the user's country.
  return [
    { name: "Fiche métier (Onisep, référence francophone)", href: `https://www.onisep.fr/recherche?context=metier&text=${q}` },
    { name: country ? `Offres d’emploi : ${country.name}` : "Offres d’emploi", href: jobSearchUrl(title, country?.code) },
  ];
}
