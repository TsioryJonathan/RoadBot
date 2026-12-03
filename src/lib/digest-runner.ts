import "server-only";
import prisma from "@/lib/prisma";
import { emailEnabled, sendEmail } from "@/lib/email";
import { buildDigest, unsubscribeToken } from "@/lib/digest";
import { abs } from "@/lib/site";
import type { CareerSuggestion } from "@/lib/ai/schema";

const WEEK_MS = 6.5 * 86_400_000; // a little under 7 days so daily runs never drift past a week
const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

export function unsubscribeUrl(userId: string) {
  const secret = process.env.BETTER_AUTH_SECRET ?? "";
  const t = unsubscribeToken(userId, secret);
  return abs(`/desabonnement?u=${encodeURIComponent(userId)}&t=${t}`);
}

/**
 * Send weekly recaps to users due for one. Safe to run often and concurrently:
 * each user is claimed with a conditional update before sending.
 */
export async function runDigest(now = new Date()) {
  if (!emailEnabled()) return { sent: 0, skipped: 0, failed: 0, reason: "email-disabled" };
  if (!process.env.BETTER_AUTH_SECRET) throw new Error("BETTER_AUTH_SECRET missing");
  const batch = Math.min(500, Math.max(1, Number(process.env.DIGEST_BATCH) || 90));
  const due = new Date(now.getTime() - WEEK_MS);

  const users = await prisma.user.findMany({
    where: {
      digestOptOut: false,
      emailVerified: true,
      plans: { some: {} },
      OR: [{ digestSentAt: null }, { digestSentAt: { lt: due } }],
    },
    orderBy: { digestSentAt: { sort: "asc", nulls: "first" } },
    take: batch,
    select: { id: true, name: true, email: true, digestSentAt: true },
  });

  let sent = 0, skipped = 0, failed = 0;
  for (const user of users) {
    // Claim: only one run can move digestSentAt from its previous value.
    const claim = await prisma.user.updateMany({
      where: { id: user.id, digestSentAt: user.digestSentAt },
      data: { digestSentAt: now },
    });
    if (!claim.count) continue;

    const plans = await prisma.savedPlan.findMany({
      where: { userId: user.id },
      orderBy: { createdAt: "desc" },
      take: 20,
      select: { title: true, career: true, completed: true, startedAt: true },
    });
    const unsubscribe = unsubscribeUrl(user.id);
    const digest = buildDigest({
      name: user.name,
      plans: plans.map((p) => ({
        title: p.title,
        steps: (p.career as unknown as CareerSuggestion).steps,
        completed: p.completed,
        startedAt: p.startedAt,
      })),
      dashboardUrl: abs("/dashboard/my-roadmaps"),
      unsubscribeUrl: unsubscribe,
      now,
    });
    if (!digest) {
      skipped++; // Nothing open: keep the claim so the user is checked again next week.
      continue;
    }
    try {
      await sendEmail({
        to: user.email,
        subject: digest.subject,
        html: digest.html,
        text: digest.text,
        headers: {
          // RFC 8058 one-click unsubscribe (Gmail/Yahoo bulk sender rules).
          "List-Unsubscribe": `<${unsubscribe.replace("/desabonnement", "/api/digest/unsubscribe")}>`,
          "List-Unsubscribe-Post": "List-Unsubscribe=One-Click",
        },
      });
      sent++;
    } catch (error) {
      failed++;
      // Release the claim so the next run retries this user.
      await prisma.user.updateMany({
        where: { id: user.id, digestSentAt: now },
        data: { digestSentAt: user.digestSentAt },
      });
      console.error("Digest send failed:", error instanceof Error ? error.message : "unknown");
    }
    await sleep(600); // Resend default limit: 2 requests per second.
  }
  return { sent, skipped, failed, reason: null };
}
