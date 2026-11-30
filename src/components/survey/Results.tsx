"use client";
import { useState } from "react";
import { ArrowRight, Check, Loader2, Pencil } from "lucide-react";
import type { CareerSuggestion } from "@/lib/ai/schema";
import {
  Button,
  BulletList,
  ChipList,
  Notice,
  ResourceList,
} from "@/components/ui";

/** Master-detail comparison of the four suggestions; any number can be saved. */
export default function Results({
  data,
  analysisId,
  onRestart,
}: {
  data: CareerSuggestion[];
  analysisId: string;
  onRestart: () => void;
}) {
  const [active, setActive] = useState(0);
  const [saving, setSaving] = useState<string | null>(null);
  const [saved, setSaved] = useState<Record<string, string>>({});
  const [error, setError] = useState("");
  const career = data[active];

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
      setSaved((s) => ({ ...s, [careerId]: body.plan.id }));
    } catch (e) {
      setError(e instanceof Error ? e.message : "Enregistrement impossible.");
    } finally {
      setSaving(null);
    }
  }

  const savedId = saved[career.id];

  return (
    <section className="results" aria-labelledby="results-title">
      <h1 id="results-title" className="display-sm">
        Quatre pistes pour toi.
      </h1>
      <p className="lead" style={{ marginTop: "var(--s4)" }}>
        Compare-les, puis enregistre celles qui t’attirent pour suivre leurs
        étapes. Tu peux en garder plusieurs.
      </p>
      {error && <Notice tone="error">{error}</Notice>}

      <div className="results-grid">
        <div
          className="pistes"
          role="tablist"
          aria-label="Pistes proposées"
          aria-orientation="vertical"
        >
          {data.map((c, i) => (
            <button
              key={c.id}
              role="tab"
              id={`tab-${c.id}`}
              aria-selected={i === active}
              aria-controls="piste-panel"
              className="piste"
              onClick={() => setActive(i)}
            >
              <strong>{c.title}</strong>
              <span className="num">
                {c.duration} · {c.steps.length} étapes
                {saved[c.id] && (
                  <>
                    {" · "}
                    <Check
                      size={14}
                      aria-label="enregistrée"
                      style={{ display: "inline", verticalAlign: "-2px" }}
                    />
                  </>
                )}
              </span>
            </button>
          ))}
        </div>

        <article
          key={career.id}
          className="piste-panel"
          id="piste-panel"
          role="tabpanel"
          aria-labelledby={`tab-${career.id}`}
        >
          <h2 className="h2">{career.title}</h2>
          {career.why && (
            <p className="why">
              <b>Pourquoi toi</b>
              {career.why}
            </p>
          )}
          <p className="lead">{career.description.overview}</p>
          <ChipList
            items={career.description.skills}
            label="Compétences clés"
          />
          {career.regulated && (
            <Notice>
              Métier réglementé : un diplôme précis est obligatoire. Vérifie les
              conditions d’accès officielles.
            </Notice>
          )}

          <div className="piste-cols">
            <div>
              <h3 className="h3">Au quotidien</h3>
              <p className="muted">{career.description.environment}</p>
              <BulletList
                items={[
                  ...career.description.missions,
                  ...career.description.responsibilities,
                ]}
              />
            </div>
            <div>
              <h3 className="h3">Les premières étapes</h3>
              <ol className="mini-steps">
                {career.steps.map((s) => (
                  <li key={s.title}>
                    <b>{s.title}</b>
                    <span className="num">{s.duration}</span>
                  </li>
                ))}
              </ol>
            </div>
          </div>

          {career.prerequisites.length > 0 && (
            <div className="piste-block">
              <h3 className="h3">Pour commencer</h3>
              <ChipList items={career.prerequisites} label="Prérequis" />
            </div>
          )}
          <div className="piste-block">
            <h3 className="h3">Sources officielles</h3>
            <ResourceList items={career.resources} />
            <p className="help">{career.salary}</p>
          </div>

          <div className="piste-actions">
            {savedId ? (
              <Button
                href={`/dashboard/my-roadmaps/${savedId}`}
                iconEnd={<ArrowRight size={18} aria-hidden />}
              >
                Ouvrir mon parcours
              </Button>
            ) : (
              <Button
                disabled={saving !== null}
                onClick={() => void save(career.id)}
                icon={
                  saving === career.id ? (
                    <Loader2 className="spin" size={18} aria-hidden />
                  ) : undefined
                }
              >
                {saving === career.id
                  ? "Enregistrement…"
                  : "Enregistrer ce parcours"}
              </Button>
            )}
            <Button
              variant="text"
              icon={<Pencil size={16} aria-hidden />}
              onClick={onRestart}
            >
              Modifier mes réponses
            </Button>
          </div>
        </article>
      </div>
      <p className="help" style={{ marginTop: "var(--s6)" }}>
        Pistes générées par IA à partir de tes réponses. Les durées sont
        indicatives ; vérifie les conditions d’accès aux formations.
      </p>
    </section>
  );
}
