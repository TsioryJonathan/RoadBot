import { Suspense } from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import prisma from "@/lib/prisma";
import { requireUser } from "@/lib/session";
import PlanView, { type PlanData } from "@/components/dashboard/PlanView";
import JobMarket, { JobMarketSkeleton } from "@/components/dashboard/JobMarket";
import type { CareerSuggestion } from "@/lib/ai/schema";

export const metadata: Metadata = { title: "Mon parcours" };

export default async function PlanPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const session = await requireUser(`/dashboard/my-roadmaps/${id}`);
  const plan = await prisma.savedPlan.findFirst({ where: { id, userId: session.user.id } });
  if (!plan) notFound();
  const career = plan.career as unknown as CareerSuggestion;
  const data: PlanData = {
    id: plan.id,
    title: plan.title,
    career,
    completed: plan.completed,
    startedAt: plan.startedAt ? plan.startedAt.toISOString().slice(0, 10) : "",
    shareToken: plan.shareToken,
  };
  return (
    <PlanView
      initial={data}
      market={
        <Suspense fallback={<JobMarketSkeleton />}>
          <JobMarket title={career.title} country={career.country} />
        </Suspense>
      }
    />
  );
}
