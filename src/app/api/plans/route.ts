import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import prisma from "@/lib/prisma";
import { parseSurveyResult } from "@/lib/ai/schema";
export async function GET(request: Request) {
  const session = await auth.api.getSession({ headers: request.headers });
  if (!session)
    return NextResponse.json({ error: "Connexion requise." }, { status: 401 });
  const plans = await prisma.savedPlan.findMany({
    where: { userId: session.user.id },
    orderBy: { createdAt: "desc" },
    take: 100,
  });
  return NextResponse.json({ plans });
}
export async function POST(request: Request) {
  const session = await auth.api.getSession({ headers: request.headers });
  if (!session)
    return NextResponse.json({ error: "Connexion requise." }, { status: 401 });
  let body;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Requête invalide." }, { status: 400 });
  }
  if (
    typeof body?.analysisId !== "string" ||
    typeof body?.careerId !== "string"
  )
    return NextResponse.json({ error: "Parcours invalide." }, { status: 400 });
  const userId = session.user.id;
  const analysis = await prisma.surveyAnalysis.findFirst({
    where: { id: body.analysisId, userId },
  });
  if (!analysis)
    return NextResponse.json(
      { error: "Analyse introuvable." },
      { status: 404 },
    );
  const career = parseSurveyResult(analysis.jsonData).jobs.find(
    (j) => j.id === body.careerId,
  );
  if (!career)
    return NextResponse.json({ error: "Métier introuvable." }, { status: 404 });
  const sourceId = `${analysis.id}:${career.id}`;
  const plan = await prisma.savedPlan.upsert({
    where: { userId_sourceId: { userId, sourceId } },
    create: { userId, sourceId, title: career.title, career },
    update: {},
  });
  return NextResponse.json({ plan });
}
