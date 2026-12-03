import test from "node:test";
import assert from "node:assert/strict";
import {
  buildDigest,
  unsubscribeToken,
  verifyUnsubscribeToken,
  type DigestPlan,
} from "../src/lib/digest";

const now = new Date("2026-12-03T12:00:00Z");
const dashboardUrl = "https://x.test/d";
const unsubscribeUrl = "https://x.test/u?u=1&t=abc";

const steps = [
  { title: "Un", duration: "2 mois" },
  { title: "Deux", duration: "3 mois" },
];

const base = (over: Partial<DigestPlan> = {}): DigestPlan => ({
  title: "Alpha",
  steps,
  completed: [0],
  startedAt: null,
  ...over,
});

const digest = (plans: DigestPlan[]) =>
  buildDigest({ name: "Ada", plans, dashboardUrl, unsubscribeUrl, now });

test("buildDigest: returns null with no plans or when every plan is completed", () => {
  assert.equal(digest([]), null);
  assert.equal(
    digest([base({ completed: [0, 1] })]),
    null,
  );
});

test("buildDigest: upcoming plan without start date", () => {
  const out = digest([base()]);
  assert.ok(out);
  assert.equal(out.subject, "Cette semaine : Deux");
  assert.ok(out.text.includes("Prochaine étape : Deux (3 mois)"));
  assert.ok(out.text.includes("1 / 2 étapes franchies"));
  assert.ok(out.text.includes("Fixe une date de départ"));
  assert.ok(out.text.includes("Se désabonner"));
  assert.ok(out.text.includes(unsubscribeUrl));
});

test("buildDigest: overdue steps lead the subject and are flagged", () => {
  const out = digest([
    base({ startedAt: new Date("2025-01-01T12:00:00Z"), completed: [] }),
  ]);
  assert.ok(out);
  assert.ok(out.subject.startsWith("2 étapes en retard"));
  assert.ok(out.text.includes("En retard"));
});

test("buildDigest: late plans are listed before on-time plans", () => {
  const out = digest([
    base({ title: "Projet Sans Retard", startedAt: now, completed: [] }),
    base({
      title: "Projet Tardif",
      startedAt: new Date("2025-01-01T12:00:00Z"),
      completed: [],
    }),
  ]);
  assert.ok(out);
  const late = out.text.indexOf("Projet Tardif");
  const onTime = out.text.indexOf("Projet Sans Retard");
  assert.ok(late >= 0, "late plan missing from text");
  assert.ok(onTime >= 0, "on-time plan missing from text");
  assert.ok(late < onTime);
});

test("buildDigest: shows at most three plan blocks and counts the rest", () => {
  const plans = ["P1", "P2", "P3", "P4", "P5"].map((title) =>
    base({ title, completed: [], startedAt: null }),
  );
  const out = digest(plans);
  assert.ok(out);
  assert.ok(out.text.includes("Et 2 autres parcours"));
});

test("buildDigest: escapes plan titles in HTML", () => {
  const out = digest([base({ title: "<script>x</script>" })]);
  assert.ok(out);
  assert.equal(out.html.includes("<script>x"), false);
  assert.ok(out.html.includes("&#60;script&#62;"));
});

test("verifyUnsubscribeToken: accepts only the token issued for that user and secret", () => {
  const token = unsubscribeToken("user1", "s3cret");
  assert.equal(verifyUnsubscribeToken("user1", token, "s3cret"), true);
  assert.equal(verifyUnsubscribeToken("user2", token, "s3cret"), false);
  assert.equal(verifyUnsubscribeToken("user1", token, "other"), false);
  assert.equal(verifyUnsubscribeToken("user1", token.slice(0, -1), "s3cret"), false);
  assert.equal(verifyUnsubscribeToken("user1", "", "s3cret"), false);
});
