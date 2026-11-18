"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowUpRight, Loader2 } from "lucide-react";
import type { CareerSuggestion } from "@/lib/ai/schema";
export type Career = CareerSuggestion & {
  description: CareerSuggestion["description"] & {
    responsabilities?: string[];
  };
};
export interface SurveyResultType {
  jobs: CareerSuggestion[];
}
export default function SurveyResult({
  data,
  analysisId,
  onRestart,
}: {
  data: CareerSuggestion[];
  analysisId: string;
  onRestart: () => void;
}) {
  const router = useRouter();
  const [saving, setSaving] = useState<string | null>(null);
  const [error, setError] = useState("");
  async function save(careerId: string) {
    if (saving) return;
    setSaving(careerId);
    setError("");
    try {
      const res = await fetch("/api/plans", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ analysisId, careerId }),
      });
      const body = await res.json();
      if (!res.ok) throw new Error(body.error);
      router.push(`/dashboard/my-roadmaps/${body.plan.id}`);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Enregistrement impossible.");
      setSaving(null);
    }
  }
  return (
    <section>
      <p className="eyebrow">TES PISTES À EXPLORER</p>
      <h1>
        Plusieurs chemins.
        <br />À toi de choisir la suite.
      </h1>
      <p className="page-intro">
        Voici quatre pistes adaptées à tes réponses. Enregistre celles qui
        t’intéressent pour suivre leurs étapes.
      </p>
      {error && (
        <p className="error-message" role="alert">
          {error}
        </p>
      )}
      <div className="result-grid">
        {data.map((career, i) => (
          <article className="result-card" key={career.id}>
            <span className="help-text">
              PISTE 0{i + 1} · {career.duration}
            </span>
            <h2>{career.title}</h2>
            <p>{career.description.overview}</p>
            <div className="skill-list">
              {career.description.skills.map((s) => (
                <span key={s}>{s}</span>
              ))}
            </div>
            <details>
              <summary>Ce que ce métier implique</summary>
              <p>{career.description.environment}</p>
              <p>
                <strong>Missions : </strong>
                {career.description.missions.join(" · ")}
              </p>
              <p>
                <strong>Responsabilités : </strong>
                {career.description.responsibilities.join(" · ")}
              </p>
              <p>
                <strong>Prérequis : </strong>
                {career.prerequisites.join(", ")}
              </p>
              <p>{career.salary}</p>
            </details>
            <details>
              <summary>Les premières étapes</summary>
              <ol className="list-decimal pl-5 mt-3 space-y-2">
                {career.steps.map((s) => (
                  <li key={s.title}>{s.title}</li>
                ))}
              </ol>
            </details>
            <div className="flex gap-3 flex-wrap">
              {career.resources.map((res) => (
                <a
                  className="resource-link text-xs"
                  key={res.href}
                  href={res.href}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  {res.name} ↗
                </a>
              ))}
            </div>
            <button
              className="button"
              disabled={saving !== null}
              onClick={() => void save(career.id)}
            >
              {saving === career.id ? (
                <>
                  <Loader2 className="animate-spin" size={17} />
                  Enregistrement…
                </>
              ) : (
                <>
                  Choisir ce parcours <ArrowUpRight size={17} />
                </>
              )}
            </button>
          </article>
        ))}
      </div>
      <p className="help-text">
        Ces pistes sont générées par IA. Les durées sont indicatives ; vérifie
        les conditions d’accès aux formations.
      </p>
      <button className="text-link mt-8" onClick={onRestart}>
        Revoir mes réponses
      </button>
    </section>
  );
}
