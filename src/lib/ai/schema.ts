export type PlanStep = { title: string; description: string; duration: string };
export type CareerSuggestion = {
  id: string;
  title: string;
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
