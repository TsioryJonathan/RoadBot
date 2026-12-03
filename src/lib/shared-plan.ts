import "server-only";
import { cache } from "react";
import prisma from "@/lib/prisma";
import type { CareerSuggestion } from "@/lib/ai/schema";

/**
 * Public, read-only view of a shared plan. Selects only what the page shows:
 * never the owner, start date or ids.
 */
export const getSharedPlan = cache(async (token: string) => {
  if (!/^[A-Za-z0-9_-]{22}$/.test(token)) return null;
  const plan = await prisma.savedPlan.findUnique({
    where: { shareToken: token },
    select: { title: true, career: true, completed: true },
  });
  if (!plan) return null;
  const career = plan.career as unknown as CareerSuggestion;
  return {
    title: plan.title,
    career: {
      ...career,
      // Explanations are personal follow-ups; keep the public page to the route itself.
      steps: career.steps.map(({ title, description, duration }) => ({
        title,
        description,
        duration,
      })),
    },
    completed: plan.completed.filter((i) => i >= 0 && i < career.steps.length),
  };
});
