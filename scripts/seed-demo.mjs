// Local demo account with sample plans. Requires the app running (npm run dev).
// Usage: node --env-file=.env scripts/seed-demo.mjs [http://localhost:3000]
// Development only: refuses to run against a non-local database or site.
import pg from "pg";

export const DEMO_EMAIL = "demo@example.test";
export const DEMO_PASSWORD = "Demo12345678!";

const site = process.argv[2] ?? "http://localhost:3000";
const db = process.env.DATABASE_URL ?? "";
if (!/localhost|127\.0\.0\.1/.test(new URL(site).hostname) || !/@(localhost|127\.0\.0\.1)[:/]/.test(db)) {
  console.error("Refusing: demo seeding is for a local site and database only.");
  process.exit(1);
}

const client = new pg.Client({ connectionString: db });
await client.connect();
await client.query(`DELETE FROM "user" WHERE email = $1`, [DEMO_EMAIL]);

const res = await fetch(`${site}/api/auth/sign-up/email`, {
  method: "POST",
  headers: { "Content-Type": "application/json", Origin: site },
  body: JSON.stringify({ email: DEMO_EMAIL, password: DEMO_PASSWORD, name: "Démo", username: "demo" }),
});
if (!res.ok) {
  console.error("Sign-up failed:", res.status, await res.text());
  process.exit(1);
}
const { rows } = await client.query(
  `UPDATE "user" SET "emailVerified" = true WHERE email = $1 RETURNING id`,
  [DEMO_EMAIL],
);
const userId = rows[0].id;

const salary =
  "Le salaire dépend du pays, de la région, du statut et de l’expérience : consulte les fiches officielles.";
const career = (title, country, why, overview, skills, steps, resources) => ({
  id: "career-1", title, country, why, regulated: false, duration: "≈ 1 an", salary,
  prerequisites: ["Bac ou équivalent", "Curiosité"],
  resources,
  description: { overview, environment: "Bureau, télétravail possible", missions: ["Concevoir", "Tester", "Collaborer"], responsibilities: [], skills },
  steps,
});
const onisep = (q) => ({ name: "Fiche métier Onisep", href: `https://www.onisep.fr/recherche?context=metier&text=${encodeURIComponent(q)}` });

const plans = [
  {
    id: "demo-ux", title: "Designer UX/UI", completed: [0], months: 5, share: "DemoShareToken_1234567",
    career: career("Designer UX/UI", "fr", "Tu aimes créer et comprendre les besoins des gens.",
      "Conçoit des produits numériques simples et utiles.", ["Figma", "Empathie", "Prototypage"], [
        { title: "Découvrir les bases", description: "Suivre un cours d’introduction gratuit.", duration: "2 mois",
          explain: "Concrètement, tu enchaînes de courts modules pratiques chaque semaine. Piège à éviter : accumuler la théorie sans pratiquer." },
        { title: "Construire un portfolio", description: "Trois projets complets publiés en ligne.", duration: "4 mois" },
        { title: "Formation certifiante", description: "Valider un titre reconnu.", duration: "6 mois" },
        { title: "Premier poste", description: "Postuler en junior ou en alternance.", duration: "3 mois" },
      ], [onisep("Designer UX"), { name: "Financer une formation (CPF)", href: "https://www.moncompteformation.gouv.fr/" }]),
  },
  {
    id: "demo-dev", title: "Développeur web", completed: [], months: 9, share: null,
    career: career("Développeur web", "mg", "Tu as cité l’informatique et la résolution de problèmes.",
      "Crée et maintient des sites et applications web.", ["JavaScript", "Logique", "Git"], [
        { title: "Apprendre HTML et CSS", description: "Bases du web avec de petits exercices.", duration: "2 mois" },
        { title: "Apprendre JavaScript", description: "Le langage du web, par la pratique.", duration: "3 mois" },
        { title: "Projets portfolio", description: "Trois applications publiées sur GitHub.", duration: "4 mois" },
        { title: "Premier emploi ou freelance", description: "Candidater localement ou à distance.", duration: "3 mois" },
      ], [onisep("Développeur web"), { name: "Offres d’emploi : Madagascar", href: "https://www.linkedin.com/jobs/search/?keywords=D%C3%A9veloppeur+web&location=Madagascar" }]),
  },
  {
    id: "demo-nurse", title: "Infirmier", completed: [], months: null, share: null,
    career: career("Infirmier", "be", "Tu veux un métier utile, au contact des gens.",
      "Soigne et accompagne les patients à l’hôpital ou à domicile.", ["Écoute", "Rigueur", "Sang-froid"], [
        { title: "Se renseigner sur les études", description: "Conditions d’accès et écoles en Belgique.", duration: "1 mois" },
        { title: "Bachelier en soins infirmiers", description: "Formation de quatre ans avec stages.", duration: "4 ans" },
        { title: "Premier poste", description: "Hôpital, maison de repos ou domicile.", duration: "3 mois" },
      ], [{ name: "Métiers et formations, Le Forem (Wallonie)", href: "https://www.leforem.be/" }]),
  },
];
for (const p of plans) {
  await client.query(
    `INSERT INTO "SavedPlan"(id, "userId", "sourceId", title, career, completed, "startedAt", "shareToken")
     VALUES ($1, $2, $3, $4, $5, $6, CASE WHEN $7::int IS NULL THEN NULL ELSE now() - make_interval(months => $7::int) END, $8)`,
    [p.id, userId, p.id, p.title, JSON.stringify(p.career), p.completed, p.months, p.share],
  );
}
await client.end();
console.log(`Demo ready: ${DEMO_EMAIL} (password in scripts/seed-demo.mjs). ${plans.length} plans, shared link /partage/DemoShareToken_1234567`);
