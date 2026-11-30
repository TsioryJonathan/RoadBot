import { routes, type Route, type Traits } from "./routes";

export type CompassOption = { label: string; traits: Partial<Traits> };
export type CompassQuestion = {
  id: string;
  title: string;
  options: CompassOption[];
};

/** Six questions, no network, no account: a deterministic first compass. */
export const compassQuestions: CompassQuestion[] = [
  {
    id: "day",
    title: "Une journée réussie, c’est surtout…",
    options: [
      {
        label: "Avoir résolu un problème difficile",
        traits: { analytic: 2, tech: 1 },
      },
      { label: "Avoir créé quelque chose de beau", traits: { creative: 2 } },
      {
        label: "Avoir aidé quelqu’un concrètement",
        traits: { people: 2, steady: 1 },
      },
      {
        label: "Avoir fabriqué quelque chose de mes mains",
        traits: { hands: 2, creative: 1 },
      },
    ],
  },
  {
    id: "work",
    title: "Tu te vois plutôt travailler…",
    options: [
      { label: "Concentré, devant un écran", traits: { tech: 2, analytic: 1 } },
      { label: "Au contact des gens toute la journée", traits: { people: 2 } },
      {
        label: "Dans un lieu vivant, à un rythme soutenu",
        traits: { hands: 2, people: 1 },
      },
      {
        label: "En alternant réflexion et échanges",
        traits: { creative: 1, people: 1, analytic: 1 },
      },
    ],
  },
  {
    id: "learn",
    title: "Tu es prêt à apprendre…",
    options: [
      {
        label: "Quelques mois, intensément, pour démarrer vite",
        traits: { tech: 1, creative: 1 },
      },
      {
        label: "Un à deux ans, avec de la pratique régulière",
        traits: { hands: 1, creative: 1, people: 1 },
      },
      {
        label: "Longtemps, si le métier en vaut la peine",
        traits: { steady: 3, analytic: 1 },
      },
    ],
  },
  {
    id: "stress",
    title: "Face à l’imprévu, tu…",
    options: [
      { label: "Cherches la cause avant d’agir", traits: { analytic: 2 } },
      { label: "Improvises une solution", traits: { creative: 2, hands: 1 } },
      { label: "Rassembles les bonnes personnes", traits: { people: 2 } },
      {
        label: "Suis la procédure, calmement",
        traits: { steady: 2, analytic: 1 },
      },
    ],
  },
  {
    id: "tools",
    title: "Les outils numériques, pour toi, c’est…",
    options: [
      { label: "Un terrain de jeu", traits: { tech: 3 } },
      { label: "Pratique, rien de plus", traits: { tech: 1 } },
      { label: "Un moyen de créer", traits: { creative: 1, tech: 1 } },
      { label: "Pas mon truc", traits: { hands: 2, people: 1 } },
    ],
  },
  {
    id: "meaning",
    title: "Ce qui compterait le plus dans ton métier…",
    options: [
      { label: "Être utile aux autres", traits: { people: 2, steady: 1 } },
      { label: "Exprimer ma créativité", traits: { creative: 3 } },
      {
        label: "Maîtriser un domaine technique",
        traits: { analytic: 1, tech: 2 },
      },
      { label: "Une carrière stable et reconnue", traits: { steady: 3 } },
    ],
  },
];

const keys: (keyof Traits)[] = [
  "creative",
  "analytic",
  "people",
  "hands",
  "tech",
  "steady",
];

export type Match = { route: Route; score: number };

/** answers: option index per question, in question order. Cosine similarity, 0–100. */
export function rankRoutes(answers: number[]): Match[] {
  const user: Traits = {
    creative: 0,
    analytic: 0,
    people: 0,
    hands: 0,
    tech: 0,
    steady: 0,
  };
  compassQuestions.forEach((q, i) => {
    const option = q.options[answers[i]];
    if (!option) return;
    for (const k of keys) user[k] += option.traits[k] ?? 0;
  });
  const norm = (t: Traits) =>
    Math.sqrt(keys.reduce((s, k) => s + t[k] ** 2, 0)) || 1;
  const nu = norm(user);
  const raw = routes.map((route) => {
    const dot = keys.reduce((s, k) => s + user[k] * route.traits[k], 0);
    return { route, cos: dot / (nu * norm(route.traits)) };
  });
  // Cosine scores of non-negative profiles cluster high; stretch them so differences read clearly.
  const hi = Math.max(...raw.map((m) => m.cos));
  const lo = Math.min(...raw.map((m) => m.cos));
  const span = hi - lo || 1;
  return raw
    .map(({ route, cos }) => ({
      route,
      score: Math.round(
        35 + ((cos - lo) / span) * (Math.max(hi * 100, 36) - 35),
      ),
    }))
    .sort((a, b) => b.score - a.score);
}

/** Compact URL-safe encoding so a result can be shared and reloaded. */
export const encodeAnswers = (a: number[]) => a.join("");
export function decodeAnswers(
  value: string | null | undefined,
): number[] | null {
  if (!value || value.length !== compassQuestions.length) return null;
  const out = [...value].map(Number);
  return out.every(
    (n, i) =>
      Number.isInteger(n) && n >= 0 && n < compassQuestions[i].options.length,
  )
    ? out
    : null;
}
