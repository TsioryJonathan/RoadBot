import { randomBytes } from "node:crypto";
import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import prisma from "@/lib/prisma";

type Context = { params: Promise<{ id: string }> };

async function owned(request: Request, context: Context) {
  const session = await auth.api.getSession({ headers: request.headers });
  if (!session) return null;
  const { id } = await context.params;
  return prisma.savedPlan.findFirst({
    where: { id, userId: session.user.id },
    select: { id: true, shareToken: true },
  });
}
const notFound = () =>
  NextResponse.json({ error: "Parcours introuvable." }, { status: 404 });

/** Create (or return) the read-only link token. 128 bits, URL-safe. */
export async function POST(request: Request, context: Context) {
  const plan = await owned(request, context);
  if (!plan) return notFound();
  if (plan.shareToken) return NextResponse.json({ token: plan.shareToken });
  const token = randomBytes(16).toString("base64url");
  await prisma.savedPlan.update({
    where: { id: plan.id },
    data: { shareToken: token },
  });
  return NextResponse.json({ token });
}

/** Revoke the link: the old URL stops working immediately. */
export async function DELETE(request: Request, context: Context) {
  const plan = await owned(request, context);
  if (!plan) return notFound();
  await prisma.savedPlan.update({
    where: { id: plan.id },
    data: { shareToken: null },
  });
  return NextResponse.json({ success: true });
}
