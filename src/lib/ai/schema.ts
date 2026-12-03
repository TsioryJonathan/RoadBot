import { parseMonths } from "@/lib/pacing";
import { formatMonths } from "@/data/routes";
export type PlanStep = {
  title: string;
  description: string;
  duration: string;
  /** Cached AI explanation (follow-up), cleared when the step is adapted. */
  explain?: string;
};
export type CareerSuggestion = {
  id: string;
  title: string;
  /** Why this career fits the profile (generated, optional on older analyses). */
  why?: string;
  /** A regulated diploma is mandatory. */
  regulated?: boolean;
  description: {
    overview: string;
    missions: string[];
    environment: string;
    responsibilities: string[];
    skills: string[];
  };
  duration: string;
  prerequisites: string[];
  resources: { href: string; name: string }[];
  salary: string;
  steps: PlanStep[];
};
export type SurveyResult = { jobs: CareerSuggestion[] };
export type Answers = Record<string, string | string[] | null>;
export type SurveyInput = {
  situation: "student" | "professional";
  answers: Answers;
};

const object = (v: unknown): v is Record<string, unknown> =>
  !!v && typeof v === "object" && !Array.isArray(v);
const string = (v: unknown): v is string =>
  typeof v === "string" && v.trim().length > 0 && v.length <= 1500;
const strings = (v: unknown): v is string[] =>
  Array.isArray(v) && v.length <= 8 && v.every(string);
export function parseSurveyResult(value: unknown): SurveyResult {
  if (!object(value) || !Array.isArray(value.jobs) || value.jobs.length !== 4)
    throw new Error("Invalid career suggestions");
  return {
    jobs: value.jobs.map((job, index) => {
      if (
        !object(job) ||
        !string(job.title) ||
        !string(job.duration) ||
        !string(job.salary) ||
        !strings(job.prerequisites) ||
        !object(job.description)
      )
        throw new Error("Invalid career");
      const d = job.description;
      if (
        !string(d.overview) ||
        !string(d.environment) ||
        !strings(d.missions) ||
        !strings(d.responsibilities) ||
        !strings(d.skills)
      )
        throw new Error("Invalid description");
      if (
        !Array.isArray(job.steps) ||
        job.steps.length < 3 ||
        job.steps.length > 6 ||
        !job.steps.every(
          (s) =>
            object(s) &&
            string(s.title) &&
            string(s.description) &&
            string(s.duration),
        )
      )
        throw new Error("Invalid steps");
      if (
        !Array.isArray(job.resources) ||
        job.resources.length > 3 ||
        !job.resources.every(
          (r) =>
            object(r) &&
            string(r.name) &&
            string(r.href) &&
            /^https:\/\//.test(r.href),
        )
      )
        throw new Error("Invalid resources");
      return {
        id: `career-${index + 1}`,
        title: job.title,
        ...(string(job.why) ? { why: job.why } : {}),
        ...(typeof job.regulated === "boolean"
          ? { regulated: job.regulated }
          : {}),
        duration: job.duration,
        salary: job.salary,
        prerequisites: job.prerequisites,
        description: {
          overview: d.overview,
          environment: d.environment,
          missions: d.missions,
          responsibilities: d.responsibilities,
          skills: d.skills,
        },
        steps: job.steps as PlanStep[],
        resources: job.resources as CareerSuggestion["resources"],
      };
    }),
  };
}

// ---------------------------------------------------------------------------
// Compact model output → canonical CareerSuggestion.
// ---------------------------------------------------------------------------

export const SALARY_NOTE =
  "Le salaire dépend du pays, de la région, du statut et de l’expérience : consulte les fiches officielles.";

/** Curated, verified links: the model never writes URLs. */
export function resourcesFor(
  title: string,
  situation: SurveyInput["situation"],
) {
  const q = encodeURIComponent(title.slice(0, 80));
  return [
    {
      name: "Fiche métier Onisep",
      href: `https://www.onisep.fr/recherche?context=metier&text=${q}`,
    },
    {
      name: "Métiers et débouchés, France Travail",
      href: "https://candidat.francetravail.fr/metierscope/",
    },
    situation === "professional"
      ? {
          name: "Financer une formation (CPF)",
          href: "https://www.moncompteformation.gouv.fr/",
        }
      : {
          name: "S’orienter avec le CIDJ",
          href: "https://www.cidj.com/s-orienter/metiers",
        },
  ];
}

const short = (v: unknown, max: number): v is string =>
  typeof v === "string" && v.trim().length > 0 && v.length <= max;
const list = (
  v: unknown,
  min: number,
  max: number,
  len: number,
): v is string[] =>
  Array.isArray(v) &&
  v.length >= min &&
  v.length <= max &&
  v.every((x) => short(x, len));

export function fromModel(
  value: unknown,
  situation: SurveyInput["situation"],
): SurveyResult {
  if (!object(value) || !Array.isArray(value.jobs) || value.jobs.length !== 4)
    throw new Error("Invalid career suggestions");
  const titles = new Set<string>();
  const jobs = value.jobs.map((job): Record<string, unknown> => {
    if (
      !object(job) ||
      !short(job.title, 120) ||
      !short(job.overview, 600) ||
      !short(job.env, 300) ||
      !list(job.missions, 1, 5, 200) ||
      !list(job.skills, 1, 6, 120) ||
      !list(job.prereq, 0, 4, 200) ||
      !Array.isArray(job.steps) ||
      job.steps.length < 3 ||
      job.steps.length > 6
    )
      throw new Error("Invalid career");
    const steps = job.steps.map((s) => {
      if (
        !object(s) ||
        !short(s.t, 160) ||
        !short(s.d, 500) ||
        !short(s.dur, 40)
      )
        throw new Error("Invalid step");
      return {
        title: s.t.trim(),
        description: s.d.trim(),
        duration: s.dur.trim(),
      };
    });
    const title = job.title.trim();
    const key = title.toLowerCase();
    if (titles.has(key)) throw new Error("Duplicate career");
    titles.add(key);
    const months = steps.reduce((n, s) => n + parseMonths(s.duration), 0);
    return {
      title,
      why: short(job.why, 400) ? job.why.trim() : undefined,
      regulated: job.regulated === true,
      duration: `≈ ${formatMonths(Math.round(months * 10) / 10)}`,
      salary: SALARY_NOTE,
      prerequisites: job.prereq,
      description: {
        overview: job.overview.trim(),
        environment: job.env.trim(),
        missions: job.missions,
        responsibilities: [],
        skills: job.skills,
      },
      resources: resourcesFor(title, situation),
      steps,
    };
  });
  // Re-run the canonical validator so stored analyses always share one shape.
  return parseSurveyResult({ jobs });
}

// ---------------------------------------------------------------------------
// Follow-ups on one saved step.
// ---------------------------------------------------------------------------

export type FollowUpKind = "explain" | "adapt";

/** {"a": "..."} → explanation text. */
export function parseExplain(value: unknown): string {
  if (!object(value) || !short(value.a, 900)) throw new Error("Invalid answer");
  return value.a.trim();
}

/** {"t","d","dur"} → replacement step (same limits as generated steps). */
export function parseAdaptedStep(value: unknown): PlanStep {
  if (
    !object(value) ||
    !short(value.t, 160) ||
    !short(value.d, 500) ||
    !short(value.dur, 40)
  )
    throw new Error("Invalid step");
  return {
    title: value.t.trim(),
    description: value.d.trim(),
    duration: value.dur.trim(),
  };
}
