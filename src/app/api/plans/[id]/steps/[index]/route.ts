import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import prisma from "@/lib/prisma";
import { formatMonths } from "@/data/routes";
import { countryByCode } from "@/data/countries";
import { parseMonths } from "@/lib/pacing";
import { AIError, generateWithFallback } from "@/lib/ai/providers";
import { ADAPT_PROMPT, EXPLAIN_PROMPT } from "@/lib/ai/prompt";
import {
  parseAdaptedStep,
  parseExplain,
  type CareerSuggestion,
  type FollowUpKind,
} from "@/lib/ai/schema";

export const maxDuration = 60;
const HOURLY_LIMIT = 20;
// One follow-up at a time per user in this process (the hourly limit is in PostgreSQL).
const busy = new Set<string>();

type Context = { params: Promise<{ id: string; index: string }> };
const error = (message: string, status: number, headers?: HeadersInit) =>
  NextResponse.json({ error: message }, { status, headers });

/** Ask the AI about one step of a saved plan: explain it, or adapt it to a note. */
export async function POST(request: Request, context: Context) {
  const session = await auth.api.getSession({ headers: request.headers });
  if (!session) return error("Connecte-toi pour continuer.", 401);
  const userId = session.user.id;
  const { id, index: rawIndex } = await context.params;

  let body: { kind?: unknown; note?: unknown };
  try {
    body = await request.json();
  } catch {
    return error("Requête invalide.", 400);
  }
  const kind = body?.kind as FollowUpKind;
  if (kind !== "explain" && kind !== "adapt")
    return error("Requête invalide.", 400);
  const note = typeof body.note === "string" ? body.note.trim() : "";
  if (kind === "adapt" && (note.length < 3 || note.length > 300))
    return error("Décris ta contrainte en 3 à 300 caractères.", 400);

  const plan = await prisma.savedPlan.findFirst({ where: { id, userId } });
  if (!plan) return error("Parcours introuvable.", 404);
  const career = plan.career as unknown as CareerSuggestion;
  const index = Number(rawIndex);
  if (!Number.isInteger(index) || index < 0 || index >= career.steps.length)
    return error("Étape introuvable.", 404);
  const step = career.steps[index];

  // A cached explanation costs nothing and does not count toward the limit.
  if (kind === "explain" && step.explain)
    return NextResponse.json({ step, cached: true });

  if (busy.has(userId))
    return error("Une question est déjà en cours.", 429, { "Retry-After": "10" });
  const recent = await prisma.followUp.count({
    where: { userId, createdAt: { gte: new Date(Date.now() - 3_600_000) } },
  });
  if (recent >= HOURLY_LIMIT)
    return error(
      `Tu as atteint la limite de ${HOURLY_LIMIT} questions par heure. Réessaie plus tard.`,
      429,
      { "Retry-After": "600" },
    );

  busy.add(userId);
  try {
    const context = JSON.stringify({
      job: career.title,
      ...(countryByCode(career.country) ? { pays: countryByCode(career.country)!.name } : {}),
      step: { t: step.title, d: step.description, dur: step.duration },
      ...(kind === "adapt"
        ? { route: career.steps.map((s) => s.title), note }
        : {}),
    });
    let next;
    if (kind === "explain") {
      const { result } = await generateWithFallback(
        EXPLAIN_PROMPT,
        context,
        parseExplain,
        request.signal,
      );
      next = { ...step, explain: result };
    } else {
      const { result } = await generateWithFallback(
        ADAPT_PROMPT,
        context,
        parseAdaptedStep,
        request.signal,
      );
      next = result; // Adapting drops the old explanation.
    }
    const steps = career.steps.map((s, i) => (i === index ? next : s));
    const months = steps.reduce((n, s) => n + parseMonths(s.duration), 0);
    const duration = `≈ ${formatMonths(Math.round(months * 10) / 10)}`;
    await prisma.$transaction([
      prisma.savedPlan.update({
        where: { id: plan.id },
        data: { career: { ...career, steps, duration } },
      }),
      prisma.followUp.create({ data: { userId, kind } }),
    ]);
    return NextResponse.json({ step: next, cached: false });
  } catch (e) {
    if (e instanceof AIError)
      return error(
        e.code === "configuration"
          ? "Le service d’orientation n’est pas encore configuré."
          : "L’IA est momentanément occupée. Réessaie dans un instant.",
        503,
        { "Retry-After": String(e.retryAfter) },
      );
    console.error(
      "Follow-up failed",
      e instanceof Error ? e.name : "Unknown error",
    );
    return error("Impossible de répondre pour le moment. Réessaie.", 500);
  } finally {
    busy.delete(userId);
  }
}
