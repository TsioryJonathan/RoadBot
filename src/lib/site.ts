export const SITE_NAME = "RoadBot";
export const SITE_TAGLINE = "Trouve ta voie. Trace la suite.";
export const SITE_DESCRIPTION =
  "Orientation et reconversion : un questionnaire, quatre pistes de métiers et un parcours étape par étape avec suivi. Boussole gratuite, sans compte.";

function origin() {
  const explicit =
    process.env.NEXT_PUBLIC_SITE_URL ||
    process.env.BETTER_AUTH_URL ||
    (process.env.VERCEL_PROJECT_PRODUCTION_URL
      ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
      : "");
  return (explicit || "http://localhost:3000").replace(/\/$/, "");
}
export const SITE_URL = origin();
export const abs = (path = "/") => `${SITE_URL}${path}`;
