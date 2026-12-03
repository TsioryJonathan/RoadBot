import test from "node:test";
import assert from "node:assert/strict";
import {
  fromModel,
  parseSurveyResult,
  resourcesFor,
} from "../src/lib/ai/schema";
import { parseMonths } from "../src/lib/pacing";

const job = (title: string) => ({
  title,
  why: "Tu aimes résoudre des problèmes et travailler sur écran.",
  overview: "Conçoit et maintient des applications web.",
  env: "Agence, start-up, télétravail",
  missions: [
    "Coder des fonctionnalités",
    "Corriger des bugs",
    "Relire du code",
  ],
  skills: ["JavaScript", "Rigueur", "Curiosité"],
  prereq: ["Bases d'algorithmique"],
  regulated: false,
  steps: [
    { t: "Bases du web", d: "HTML, CSS et JavaScript.", dur: "2 mois" },
    { t: "Un framework", d: "React et projets guidés.", dur: "3 mois" },
    { t: "Projets", d: "Trois projets publiés.", dur: "3 mois" },
    { t: "Candidatures", d: "Portfolio et entretiens.", dur: "1 an" },
  ],
});

test("compact model output becomes a canonical, valid result", () => {
  const out = fromModel({ jobs: ["A", "B", "C", "D"].map(job) }, "student");
  assert.equal(out.jobs.length, 4);
  const first = out.jobs[0];
  assert.equal(first.id, "career-1");
  assert.equal(first.duration, "≈ 20 mois");
  assert.equal(first.why?.startsWith("Tu aimes"), true);
  assert.equal(first.steps[0].title, "Bases du web");
  assert.ok(first.resources.every((r) => r.href.startsWith("https://")));
  // Stored shape re-parses (cache + saving a plan use the canonical validator).
  assert.deepEqual(parseSurveyResult(out), out);
});

test("model links are never trusted: resources come from the curated list", () => {
  const out = fromModel(
    {
      jobs: ["A", "B", "C", "D"].map((t) => ({
        ...job(t),
        resources: [{ href: "javascript:x" }],
      })),
    },
    "professional",
    "fr",
  );
  assert.ok(
    out.jobs[0].resources.some((r) => r.href.includes("moncompteformation")),
  );
  assert.ok(
    resourcesFor("Data & IA", "student", "fr")[0].href.includes(
      "text=Data%20%26%20IA",
    ),
  );
});

test("duplicates, missing steps and wrong counts are rejected", () => {
  assert.throws(() =>
    fromModel({ jobs: ["A", "A", "C", "D"].map(job) }, "student"),
  );
  assert.throws(() => fromModel({ jobs: ["A", "B", "C"].map(job) }, "student"));
  assert.throws(() =>
    fromModel(
      { jobs: ["A", "B", "C", "D"].map((t) => ({ ...job(t), steps: [] })) },
      "student",
    ),
  );
});

test("durations parse to months", () => {
  assert.equal(parseMonths("3 mois"), 3);
  assert.equal(parseMonths("2 ans"), 24);
  assert.equal(parseMonths("6 semaines"), 1.4);
  assert.equal(parseMonths("3-4 mois"), 3.5);
  assert.equal(parseMonths("1 an et demi"), 18);
});
