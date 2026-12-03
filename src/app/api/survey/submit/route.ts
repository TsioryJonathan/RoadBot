import { createHash } from "node:crypto";
import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import prisma from "@/lib/prisma";
import { questionList } from "@/data/surveyQuestion/questionList";
import { fromModel, type SurveyInput } from "@/lib/ai/schema";
import { AIError, generateWithFallback } from "@/lib/ai/providers";
import { CAREER_PROMPT } from "@/lib/ai/prompt";
import { countryByName } from "@/data/countries";

export const maxDuration = 90;
const pending = new Map<string, Promise<unknown>>();
export async function POST(request: Request) {
  try {
    const session = await auth.api.getSession({ headers: request.headers });
    if (!session)
      return NextResponse.json(
        { error: "Connecte-toi pour créer ton parcours." },
        { status: 401 },
      );
    if (Number(request.headers.get("content-length") || 0) > 16000)
      return NextResponse.json(
        { error: "Profil trop volumineux." },
        { status: 413 },
      );
    const raw = await request.text();
    if (raw.length > 16000)
      return NextResponse.json(
        { error: "Profil trop volumineux." },
        { status: 413 },
      );
    let body: SurveyInput;
    try {
      body = JSON.parse(raw);
    } catch {
      return NextResponse.json(
        { error: "Requête JSON invalide." },
        { status: 400 },
      );
    }
    if (
      !body ||
      !["student", "professional"].includes(body.situation) ||
      !body.answers ||
      typeof body.answers !== "object" ||
      Array.isArray(body.answers)
    )
      return NextResponse.json({ error: "Profil invalide." }, { status: 400 });
    const profile: Record<string, string | string[]> = {
      situation: body.situation,
    };
    for (const question of questionList[body.situation]) {
      const answer = body.answers[question.id];
      const valid =
        question.type === "text"
          ? answer == null ||
            (typeof answer === "string" && answer.length <= 1000)
          : question.type === "multi"
            ? Array.isArray(answer) &&
              answer.length > 0 &&
              answer.length <= question.options!.length &&
              answer.every((a) => question.options!.includes(a))
            : typeof answer === "string" && question.options!.includes(answer);
      if (!valid)
        return NextResponse.json(
          { error: "Complète les questions avant de continuer." },
          { status: 400 },
        );
      // Gender is irrelevant for orientation; never send it to providers.
      if (question.key === "genre") continue;
      // Short keys instead of full questions: same meaning, fewer input tokens.
      if (answer != null && answer !== "")
        profile[question.key] = Array.isArray(answer)
          ? [...new Set(answer)].sort()
          : answer.trim();
    }
    const country = countryByName(profile["pays"])?.code ?? null;
    const fingerprint = createHash("sha256")
      .update("v2" + JSON.stringify(profile))
      .digest("hex");
    const userId = session.user.id;
    const key = `${userId}:${fingerprint}`;
    const cached = await prisma.surveyAnalysis.findUnique({
      where: { userId_fingerprint: { userId, fingerprint } },
    });
    if (cached)
      return NextResponse.json({
        data: cached.jsonData,
        analysisId: cached.id,
        cached: true,
      });
    if (pending.has(key)) return NextResponse.json(await pending.get(key));
    const recent = await prisma.surveyAnalysis.count({
      where: { userId, createdAt: { gte: new Date(Date.now() - 3_600_000) } },
    });
    if (
      recent >= 5 ||
      [...pending.keys()].some((k) => k.startsWith(`${userId}:`))
    )
      return NextResponse.json(
        {
          error:
            "Une analyse est déjà en cours ou la limite de 5 profils par heure est atteinte.",
        },
        { status: 429, headers: { "Retry-After": "60" } },
      );
    const work = (async () => {
      const { result } = await generateWithFallback(
        CAREER_PROMPT,
        JSON.stringify(profile),
        (value) => fromModel(value, body.situation, country),
        request.signal,
      );
      const analysis = await prisma.surveyAnalysis.upsert({
        where: { userId_fingerprint: { userId, fingerprint } },
        create: { userId, fingerprint, jsonData: result },
        update: {},
      });
      return {
        data: analysis.jsonData,
        analysisId: analysis.id,
        cached: false,
      };
    })();
    pending.set(key, work);
    try {
      return NextResponse.json(await work);
    } finally {
      pending.delete(key);
    }
  } catch (error) {
    if (error instanceof AIError)
      return NextResponse.json(
        {
          error:
            error.code === "configuration"
              ? "Le service d’orientation n’est pas encore configuré."
              : "Les services d’orientation sont momentanément occupés. Tes réponses sont conservées : réessaie dans un instant.",
        },
        { status: 503, headers: { "Retry-After": String(error.retryAfter) } },
      );
    console.error(
      "Survey request failed",
      error instanceof Error ? error.name : "Unknown error",
    );
    return NextResponse.json(
      { error: "Impossible de terminer l’analyse. Réessaie dans un instant." },
      { status: 500 },
    );
  }
}
