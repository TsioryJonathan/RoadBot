import type { SurveyInput, SurveyResult } from "@/lib/ai/schema";
export async function submitSurvey(
  input: SurveyInput,
): Promise<{ data: SurveyResult; analysisId: string; cached: boolean }> {
  const response = await fetch("/api/survey/submit", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(input),
  });
  const body = await response.json();
  if (!response.ok)
    throw new Error(body.error || "Impossible d’analyser ton profil.");
  return body;
}
