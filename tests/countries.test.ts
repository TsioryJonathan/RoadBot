import test from "node:test";
import assert from "node:assert/strict";
import {
  countryByCode,
  countryByName,
  jobSearchUrl,
  resourcesFor,
  searchTerm,
} from "../src/data/countries";
import { parseAdzuna } from "../src/lib/job-market";
import { fromModel, parseSurveyResult } from "../src/lib/ai/schema";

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

test("searchTerm keeps the first title variant without parentheses", () => {
  assert.equal(
    searchTerm("Développeur web / Développeuse web (H/F)"),
    "Développeur web",
  );
  assert.equal(searchTerm("Data | IA"), "Data");
});

test("jobSearchUrl builds a keyless LinkedIn search, with location when known", () => {
  const withCountry = jobSearchUrl("Infirmier", "mg");
  assert.ok(withCountry.startsWith("https://www.linkedin.com/jobs/search/?"));
  assert.ok(withCountry.includes("location=Madagascar"));
  assert.ok(withCountry.includes("keywords=Infirmier"));

  const withoutCountry = jobSearchUrl("Infirmier", null);
  assert.ok(withoutCountry.includes("keywords=Infirmier"));
  assert.ok(!withoutCountry.includes("location="));
});

test("resourcesFor returns curated links per country and situation", () => {
  const pro = resourcesFor("Infirmier", "professional", "fr");
  assert.ok(pro.some((r) => r.href.includes("moncompteformation")));

  const be = resourcesFor("Infirmier", "student", "be");
  assert.ok(be.some((r) => r.href.includes("leforem.be")));

  const mg = resourcesFor("Infirmier", "student", "mg");
  assert.equal(mg.length, 2);
  assert.ok(mg[1].href.includes("location=Madagascar"));

  const none = resourcesFor("Infirmier", "student", null);
  assert.equal(none.length, 2);

  for (const list of [pro, be, mg, none]) {
    for (const r of list) assert.ok(r.href.startsWith("https://"), r.href);
  }
});

test("countryByName and countryByCode look up known countries only", () => {
  assert.equal(countryByName("Suisse")?.code, "ch");
  assert.equal(countryByName("Autre pays"), null);
  assert.equal(countryByCode("zz"), null);
});

test("fromModel tags jobs with the country and the tag survives re-parsing", () => {
  const out = fromModel({ jobs: ["A", "B", "C", "D"].map(job) }, "student", "ch");
  assert.ok(out.jobs.every((j) => j.country === "ch"));
  assert.deepEqual(parseSurveyResult(out), out);
});

test("parseSurveyResult drops an invalid country code", () => {
  const out = fromModel({ jobs: ["A", "B", "C", "D"].map(job) }, "student", "ch");
  const tampered = {
    jobs: out.jobs.map((j, i) => (i === 0 ? { ...j, country: "FRA" } : j)),
  };
  const parsed = parseSurveyResult(tampered);
  assert.equal(parsed.jobs[0].country, undefined);
  assert.equal(parsed.jobs[1].country, "ch");
});

test("parseAdzuna rejects unknown shapes", () => {
  assert.equal(parseAdzuna(null), null);
  assert.equal(parseAdzuna("x"), null);
  assert.equal(parseAdzuna({}), null);
  assert.equal(parseAdzuna({ results: [] }), null);
});

test("parseAdzuna keeps only safe https offers and rounds the mean salary", () => {
  const parsed = parseAdzuna({
    count: 1234,
    mean: 41000.4,
    results: [
      {
        title: "<strong>Dev</strong>",
        redirect_url: "https://adzuna.example/1",
        company: { display_name: "ACME" },
        location: { display_name: "Lyon" },
      },
      { title: "No url" },
      { title: "Bad", redirect_url: "javascript:alert(1)" },
    ],
  });
  assert.ok(parsed);
  assert.equal(parsed.count, 1234);
  assert.equal(parsed.meanSalary, 41000);
  assert.equal(parsed.offers.length, 1);
  assert.equal(parsed.offers[0].title, "Dev");
  assert.equal(parsed.offers[0].company, "ACME");
  assert.equal(parsed.offers[0].location, "Lyon");
});
