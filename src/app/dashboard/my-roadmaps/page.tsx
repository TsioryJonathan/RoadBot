"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowUpRight, Route, Loader2 } from "lucide-react";
import type { CareerSuggestion } from "@/lib/ai/schema";
export type SavedPlan = {
  id: string;
  title: string;
  career: CareerSuggestion;
  completed: number[];
  createdAt: string;
};
export default function MyRoadmaps() {
  const [plans, setPlans] = useState<SavedPlan[] | null>(null);
  const [error, setError] = useState("");
  const [retry, setRetry] = useState(0);
  useEffect(() => {
    const controller = new AbortController();
    fetch("/api/plans", { signal: controller.signal })
      .then(async (r) => {
        if (!r.ok) throw new Error();
        const b = await r.json();
        setPlans(b.plans);
        setError("");
      })
      .catch(() => {
        if (!controller.signal.aborted)
          setError("Impossible de charger tes parcours.");
      });
    return () => controller.abort();
  }, [retry]);
  return (
    <>
      <div className="plan-title-row">
        <div>
          <p className="eyebrow">TON ESPACE</p>
          <h1>La suite se dessine ici.</h1>
          <p className="page-intro">
            Retrouve tes parcours et avance à ton rythme.
          </p>
        </div>
        <Link href="/dashboard/roadmap/new" className="button button-small">
          Nouveau parcours <ArrowUpRight size={17} />
        </Link>
      </div>
      {error ? (
        <div className="error-message" role="alert">
          {error}{" "}
          <button className="underline" onClick={() => setRetry((n) => n + 1)}>
            Réessayer
          </button>
        </div>
      ) : !plans ? (
        <div className="loading-panel" role="status">
          <Loader2 className="animate-spin" />
          Chargement de tes parcours…
        </div>
      ) : plans.length === 0 ? (
        <section className="empty-panel">
          <Route size={36} />
          <h2>Tout commence par une piste.</h2>
          <p>
            Tu n’as pas encore de parcours enregistré. Réponds aux questions
            pour découvrir les métiers qui te ressemblent.
          </p>
          <Link href="/dashboard/roadmap/new" className="button">
            Trouver ma voie <ArrowUpRight size={18} />
          </Link>
        </section>
      ) : (
        <div className="plan-list">
          {plans.map((plan) => (
            <Link
              href={`/dashboard/my-roadmaps/${plan.id}`}
              className="plan-card"
              key={plan.id}
            >
              <div className="flex justify-between text-primary">
                <Route size={22} />
                <ArrowUpRight size={20} />
              </div>
              <h2>{plan.title}</h2>
              <p>{plan.career.description.overview}</p>
              <p className="mt-5">
                {plan.completed.length} / {plan.career.steps.length} étapes
                terminées
              </p>
            </Link>
          ))}
        </div>
      )}
    </>
  );
}
