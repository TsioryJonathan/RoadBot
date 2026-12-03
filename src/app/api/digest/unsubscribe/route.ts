import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { verifyUnsubscribeToken } from "@/lib/digest";

/**
 * POST ?u=<userId>&t=<token>[&action=subscribe]
 * Used by the /desabonnement page and by mail clients' one-click unsubscribe (RFC 8058).
 */
export async function POST(request: Request) {
  const url = new URL(request.url);
  const u = url.searchParams.get("u") ?? "";
  const t = url.searchParams.get("t") ?? "";
  const secret = process.env.BETTER_AUTH_SECRET;
  if (!secret || !u || !t || !verifyUnsubscribeToken(u, t, secret))
    return NextResponse.json({ error: "Lien invalide." }, { status: 400 });
  const subscribe = url.searchParams.get("action") === "subscribe";
  await prisma.user.updateMany({
    where: { id: u },
    data: { digestOptOut: !subscribe },
  });
  return NextResponse.json({ subscribed: subscribe });
}
