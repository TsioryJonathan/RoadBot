import { timingSafeEqual } from "node:crypto";
import { NextResponse } from "next/server";
import { runDigest } from "@/lib/digest-runner";

export const maxDuration = 300;
export const dynamic = "force-dynamic";

function authorized(request: Request) {
  const secret = process.env.CRON_SECRET;
  if (!secret || secret.length < 16) return false;
  const given = Buffer.from(request.headers.get("authorization") ?? "");
  const expected = Buffer.from(`Bearer ${secret}`);
  return given.length === expected.length && timingSafeEqual(given, expected);
}

/** Called daily by a scheduler with `Authorization: Bearer $CRON_SECRET`. */
async function handle(request: Request) {
  if (!authorized(request))
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  try {
    return NextResponse.json(await runDigest());
  } catch (error) {
    console.error("Digest run failed:", error instanceof Error ? error.message : "unknown");
    return NextResponse.json({ error: "Digest run failed" }, { status: 500 });
  }
}
export const GET = handle;
export const POST = handle;
