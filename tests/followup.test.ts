import test from "node:test";
import assert from "node:assert/strict";
import { planProgress } from "../src/lib/pacing";
import { parseAdaptedStep, parseExplain } from "../src/lib/ai/schema";

const steps = [
  { title: "A", duration: "2 mois" },
  { title: "B", duration: "1 an" },
  { title: "C", duration: "6 semaines" },
];

test("planProgress: nothing done and no start date", () => {
  const p = planProgress(steps, [], null);
  assert.equal(p.nextIndex, 0);
  assert.equal(p.nextDue, null);
  assert.equal(p.overdue, 0);
  assert.equal(p.milestones, null);
  assert.ok(p.remaining > 0);
});

test("planProgress: all steps completed finishes the route", () => {
  const p = planProgress(steps, [0, 1, 2], null);
  assert.equal(p.nextIndex, -1);
  assert.equal(p.nextDue, null);
});

test("planProgress: past deadlines are counted as overdue", () => {
  const now = new Date("2026-01-01");
  const p = planProgress(steps, [0], new Date("2020-01-01T12:00:00Z"), now);
  assert.equal(p.nextIndex, 1);
  assert.equal(p.overdue, 2);
  assert.ok(p.milestones);
  assert.equal(p.nextDue, p.milestones[1].end);
});

test("planProgress: out-of-range and negative indexes are ignored", () => {
  const p = planProgress(steps, [5, -1], null);
  assert.deepEqual(p.done, []);
  assert.equal(p.nextIndex, 0);
});

test("parseExplain: trims valid text", () => {
  assert.equal(parseExplain({ a: "  texte  " }), "texte");
});

test("parseExplain: rejects missing, empty and oversized answers", () => {
  assert.throws(() => parseExplain({}));
  assert.throws(() => parseExplain({ a: "" }));
  assert.throws(() => parseExplain({ a: "x".repeat(901) }));
});

test("parseAdaptedStep: maps short keys to a plan step", () => {
  assert.deepEqual(
    parseAdaptedStep({ t: "Titre", d: "Desc", dur: "3 mois" }),
    { title: "Titre", description: "Desc", duration: "3 mois" },
  );
});

test("parseAdaptedStep: rejects missing duration and overlong title", () => {
  assert.throws(() => parseAdaptedStep({ t: "Titre", d: "Desc" }));
  assert.throws(() =>
    parseAdaptedStep({ t: "x".repeat(161), d: "Desc", dur: "3 mois" }),
  );
});
