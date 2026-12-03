import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import prisma from "@/lib/prisma";
type Context = { params: Promise<{ id: string }> };
async function owned(request: Request, context: Context) {
  const session = await auth.api.getSession({ headers: request.headers });
  if (!session) return null;
  const { id } = await context.params;
  return prisma.savedPlan.findFirst({ where: { id, userId: session.user.id } });
}
export async function GET(request: Request, context: Context) {
  const plan = await owned(request, context);
  return plan
    ? NextResponse.json({ plan })
    : NextResponse.json({ error: "Parcours introuvable." }, { status: 404 });
}
export async function PATCH(request: Request, context: Context) {
  const plan = await owned(request, context);
  if (!plan)
    return NextResponse.json(
      { error: "Parcours introuvable." },
      { status: 404 },
    );
  let body;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Requête invalide." }, { status: 400 });
  }
  const career = plan.career as { steps?: unknown[] };
  const data: { completed?: number[]; startedAt?: Date | null } = {};
  if ("completed" in (body ?? {})) {
    if (
      !Array.isArray(body.completed) ||
      body.completed.length > 6 ||
      !body.completed.every(
        (n: unknown) =>
          Number.isInteger(n) &&
          Number(n) >= 0 &&
          Number(n) < (career.steps?.length ?? 0),
      )
    )
      return NextResponse.json(
        { error: "Progression invalide." },
        { status: 400 },
      );
    data.completed = [...new Set<number>(body.completed)];
  }
  if ("startedAt" in (body ?? {})) {
    // "YYYY-MM-DD" (stored at noon UTC to stay on the same day everywhere) or null.
    const v = body.startedAt;
    if (v === null) data.startedAt = null;
    else if (
      typeof v === "string" &&
      /^\d{4}-\d{2}-\d{2}$/.test(v) &&
      !Number.isNaN(Date.parse(`${v}T12:00:00Z`))
    )
      data.startedAt = new Date(`${v}T12:00:00Z`);
    else
      return NextResponse.json({ error: "Date invalide." }, { status: 400 });
  }
  if (!Object.keys(data).length)
    return NextResponse.json({ error: "Requête invalide." }, { status: 400 });
  const updated = await prisma.savedPlan.update({
    where: { id: plan.id },
    data,
  });
  return NextResponse.json({ plan: updated });
}
export async function DELETE(request: Request, context: Context) {
  const plan = await owned(request, context);
  if (!plan)
    return NextResponse.json(
      { error: "Parcours introuvable." },
      { status: 404 },
    );
  await prisma.savedPlan.delete({ where: { id: plan.id } });
  return NextResponse.json({ success: true });
}
