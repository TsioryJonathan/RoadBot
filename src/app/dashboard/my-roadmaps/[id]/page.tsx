"use client";
import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, Loader2, Trash2 } from "lucide-react";
import type { SavedPlan } from "../page";
export default function PlanPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const [plan, setPlan] = useState<SavedPlan | null>(null);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  useEffect(() => {
    const controller = new AbortController();
    fetch(`/api/plans/${id}`, { signal: controller.signal })
      .then(async (r) => {
        const b = await r.json();
        if (!r.ok) throw new Error(b.error);
        setPlan(b.plan);
      })
      .catch((e) => {
        if (!controller.signal.aborted) setError(e.message);
      });
    return () => controller.abort();
  }, [id]);
  async function toggle(index: number) {
    if (!plan || saving) return;
    setSaving(true);
    setError("");
    const completed = plan.completed.includes(index)
      ? plan.completed.filter((i) => i !== index)
      : [...plan.completed, index];
    const previous = plan;
    setPlan({ ...plan, completed });
    try {
      const r = await fetch(`/api/plans/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ completed }),
      });
      const b = await r.json();
      if (!r.ok) throw new Error(b.error);
      setPlan(b.plan);
    } catch {
      setPlan(previous);
      setError("Ta progression n’a pas été enregistrée. Réessaie.");
    } finally {
      setSaving(false);
    }
  }
  async function remove() {
    setSaving(true);
    try {
      const r = await fetch(`/api/plans/${id}`, { method: "DELETE" });
      if (!r.ok) throw new Error();
      router.push("/dashboard/my-roadmaps");
    } catch {
      setError("Suppression impossible. Réessaie.");
      setSaving(false);
    }
  }
  return (
    <>
      <Link className="text-link mb-8" href="/dashboard/my-roadmaps">
        <ArrowLeft size={16} />
        Mes parcours
      </Link>
      {error && (
        <p className="error-message" role="alert">
          {error}
        </p>
      )}
      {!plan ? (
        !error && (
          <div className="loading-panel" role="status">
            <Loader2 className="animate-spin" />
            Chargement du parcours…
          </div>
        )
      ) : (
        <>
          <p className="eyebrow">
            TON PARCOURS · {plan.completed.length}/{plan.career.steps.length}{" "}
            ÉTAPES
          </p>
          <h1>{plan.title}</h1>
          <p className="page-intro">{plan.career.description.overview}</p>
          {plan.completed.length === plan.career.steps.length && (
            <p className="mt-5 text-primary" role="status">
              Toutes les étapes sont terminées. Prends le temps de mesurer le
              chemin parcouru !
            </p>
          )}
          <div className="step-list">
            {plan.career.steps.map((step, i) => (
              <label
                key={i}
                className={`plan-step ${plan.completed.includes(i) ? "is-complete" : ""}`}
              >
                <input
                  type="checkbox"
                  checked={plan.completed.includes(i)}
                  disabled={saving}
                  onChange={() => void toggle(i)}
                  aria-label={`Terminer : ${step.title}`}
                />
                <div>
                  <small>{step.duration}</small>
                  <h2>{step.title}</h2>
                  <p>{step.description}</p>
                </div>
              </label>
            ))}
          </div>
          <h2 className="text-2xl font-bold mb-4">Pour aller plus loin</h2>
          <div className="flex gap-5 flex-wrap">
            {plan.career.resources.map((res) => (
              <a
                key={res.href}
                href={res.href}
                target="_blank"
                rel="noopener noreferrer"
                className="resource-link"
              >
                {res.name} ↗
              </a>
            ))}
          </div>
          <p className="help-text mt-6">
            Durées indicatives. Vérifie les exigences des formations et diplômes
            auprès des organismes concernés.
          </p>
          <div className="mt-12">
            {confirmDelete ? (
              <div className="flex items-center gap-4 flex-wrap">
                <span className="text-sm">
                  Supprimer ce parcours et sa progression ?
                </span>
                <button
                  className="button button-small button-ghost"
                  disabled={saving}
                  onClick={() => void remove()}
                >
                  Oui, supprimer
                </button>
                <button
                  className="text-link"
                  disabled={saving}
                  onClick={() => setConfirmDelete(false)}
                >
                  Annuler
                </button>
              </div>
            ) : (
              <button
                className="text-link text-muted-foreground"
                onClick={() => setConfirmDelete(true)}
              >
                <Trash2 size={15} />
                Supprimer ce parcours
              </button>
            )}
          </div>
        </>
      )}
    </>
  );
}
