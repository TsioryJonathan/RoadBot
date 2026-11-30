import test from "node:test";
import assert from "node:assert/strict";
import {
  compassQuestions,
  decodeAnswers,
  encodeAnswers,
  rankRoutes,
} from "../src/data/compass";
import { formatMonths, routes, totalMonths } from "../src/data/routes";

test("every career has steps and a positive duration", () => {
  for (const r of routes) {
    assert.ok(r.steps.length >= 4, r.slug);
    assert.ok(totalMonths(r) > 0, r.slug);
    for (const s of r.steps)
      for (const res of s.resources) assert.match(res.href, /^https:\/\//);
  }
});

test("ranking returns all careers sorted and bounded", () => {
  const ranked = rankRoutes(compassQuestions.map(() => 0));
  assert.equal(ranked.length, routes.length);
  for (let i = 1; i < ranked.length; i++)
    assert.ok(ranked[i - 1].score >= ranked[i].score);
  assert.ok(ranked.every((m) => m.score >= 0 && m.score <= 100));
});

test("opposite profiles pick different careers", () => {
  const tech = rankRoutes([0, 0, 0, 0, 0, 2])[0].route.slug;
  const craft = rankRoutes([3, 2, 1, 1, 3, 1])[0].route.slug;
  assert.notEqual(tech, craft);
});

test("answers survive an encode/decode round trip and reject garbage", () => {
  const a = [1, 0, 2, 3, 0, 1];
  assert.deepEqual(decodeAnswers(encodeAnswers(a)), a);
  assert.equal(decodeAnswers("99"), null);
  assert.equal(decodeAnswers("999999"), null);
  assert.equal(decodeAnswers(null), null);
});

test("duration formatting", () => {
  assert.equal(formatMonths(1), "1 mois");
  assert.equal(formatMonths(12), "1 an");
  assert.equal(formatMonths(72), "6 ans");
  assert.equal(formatMonths(7), "7 mois");
});
