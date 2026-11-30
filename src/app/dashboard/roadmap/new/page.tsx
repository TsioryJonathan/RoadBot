import type { Metadata } from "next";
import Survey from "@/components/survey/Survey";
import { requireUser } from "@/lib/session";

export const metadata: Metadata = { title: "Nouvelle analyse" };

export default async function NewRoadmap() {
  await requireUser("/dashboard/roadmap/new");
  return <Survey />;
}
