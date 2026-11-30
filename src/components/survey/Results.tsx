"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowUpRight, Loader2, ExternalLink } from "lucide-react";
import type { CareerSuggestion } from "@/lib/ai/schema";

export default function Results({
  data,
  analysisId,
  onRestart,
}: {
  data: CareerSuggestion[];
  analysisId: string;
  onRestart: () => void;
}) {
  const router = useRouter();
  const [active, setActive] = useState(0);
  const [saving, setSaving] = useState<string | null>(null);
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
      router.push(`/dashboard/my-roadmaps/${body.plan.id}`);
      router.refresh();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Enregistrement impossible.");
      setSaving(null);
    }
  }

  return (
    <section className="results" aria-labelledby="results-title">
      <h1 id="results-title" className="display-sm">
        Quatre chemins. À toi de choisir.
      </h1>
      <p className="lead dim" style={{ marginTop: 20, maxWidth: "50ch" }}>
        Voici quatre pistes adaptées à tes réponses. Compare-les, puis enregistre celle qui t’attire pour
        suivre ses étapes.
      </p>
      {error && (
        <p className="notice error" role="alert">
          {error}
        </p>
      )}
      <div className="results-grid">
        <div className="pistes" role="tablist" aria-label="Pistes proposées" aria-orientation="vertical">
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
          <h2 className="h2" style={{ fontSize: "clamp(2.2rem,4.6vw,4.4rem)" }}>
            {career.title}
          </h2>
          <p className="lead" style={{ marginTop: 20 }}>
            {career.description.overview}
          </p>
          <ul className="prereq" aria-label="Compétences clés" style={{ marginTop: 24 }}>
            {career.description.skills.map((s) => (
              <li className="chip" key={s}>
                {s}
              </li>
            ))}
          </ul>

          <div className="piste-cols">
            <div>
              <h3 className="h3">Au quotidien</h3>
              <p className="dim">{career.description.environment}</p>
              <ul className="day-list">
                {[...career.description.missions, ...career.description.responsibilities].map((m) => (
                  <li key={m}>{m}</li>
                ))}
              </ul>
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

          <p className="dim">
            <b className="paint">Prérequis :</b> {career.prerequisites.join(", ")}. {career.salary}
          </p>
          <ul className="res-inline">
            {career.resources.map((r) => (
              <li key={r.href}>
                <a className="link" href={r.href} target="_blank" rel="noopener noreferrer">
                  {r.name} <ExternalLink size={14} aria-hidden />
                  <span className="sr-only"> (nouvel onglet)</span>
                </a>
              </li>
            ))}
          </ul>

          <div className="piste-actions">
            <button className="btn" disabled={saving !== null} onClick={() => void save(career.id)}>
              {saving === career.id ? (
                <>
                  <Loader2 className="spin" size={18} aria-hidden /> Enregistrement…
                </>
              ) : (
                <>
                  Choisir ce parcours <ArrowUpRight size={18} aria-hidden />
                </>
              )}
            </button>
            <button className="link dim" onClick={onRestart}>
              Revoir mes réponses
            </button>
          </div>
        </article>
      </div>
      <p className="help">
        Ces pistes sont générées par IA. Les durées sont indicatives ; vérifie les conditions d’accès aux
        formations.
      </p>
    </section>
  );
}
