"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, ExternalLink, Trash2 } from "lucide-react";
import { toast } from "sonner";
import type { CareerSuggestion } from "@/lib/ai/schema";
import { parseMonths } from "@/lib/pacing";
import RouteTimeline from "@/components/route/RouteTimeline";
import ProgressRing from "@/components/route/ProgressRing";
import RouteTools, { usePacing } from "@/components/route/RouteTools";

export type PlanData = { id: string; title: string; career: CareerSuggestion; completed: number[] };

export default function PlanView({ initial }: { initial: PlanData }) {
  const router = useRouter();
  const [plan, setPlan] = useState(initial);
  const [saving, setSaving] = useState(false);
  const [confirm, setConfirm] = useState(false);
  const steps = plan.career.steps.map((s) => ({ ...s, months: parseMonths(s.duration) }));
  const { start, setStart, milestones } = usePacing(plan.id, steps);
  const done = plan.completed.filter((i) => i < steps.length);
  const remaining = steps.reduce((n, s, i) => (done.includes(i) ? n : n + s.months), 0);
  const finished = done.length === steps.length;

  async function toggle(index: number) {
    if (saving) return;
    const completed = done.includes(index)
      ? done.filter((i) => i !== index)
      : [...done, index].sort((a, b) => a - b);
    const previous = plan;
    setPlan({ ...plan, completed });
    setSaving(true);
    try {
      const r = await fetch(`/api/plans/${plan.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ completed }),
      });
      if (!r.ok) throw new Error();
      if (completed.length === steps.length) toast.success("Parcours terminé. Bravo !");
    } catch {
      setPlan(previous);
      toast.error("Ta progression n’a pas été enregistrée. Réessaie.");
    } finally {
      setSaving(false);
    }
  }

  async function remove() {
    setSaving(true);
    try {
      const r = await fetch(`/api/plans/${plan.id}`, { method: "DELETE" });
      if (!r.ok) throw new Error();
      router.push("/dashboard/my-roadmaps");
      router.refresh();
    } catch {
      toast.error("Suppression impossible. Réessaie.");
      setSaving(false);
    }
  }

  return (
    <div>
      <Link className="link back" href="/dashboard/my-roadmaps">
        <ArrowLeft size={16} aria-hidden /> Mes parcours
      </Link>
      <header className="ws-head" style={{ marginTop: 32 }}>
        <div>
          <h1 className="display-sm">{plan.title}</h1>
          <p className="lead" style={{ marginTop: 20, maxWidth: "52ch" }}>
            {plan.career.description.overview}
          </p>
          {finished && (
            <p className="notice" role="status">
              Toutes les étapes sont terminées. Prends le temps de mesurer le chemin parcouru.
            </p>
          )}
        </div>
      </header>

      <div className="route-layout">
        <RouteTimeline
          steps={steps}
          completed={done}
          onToggle={toggle}
          disabled={saving}
          milestones={milestones}
        />
        <aside className="route-aside" aria-label="Ta progression">
          <ProgressRing done={done.length} total={steps.length} />
          <p className="aside-count num">
            <b>{done.length}</b> / {steps.length} étapes
          </p>
          <RouteTools
            title={plan.title}
            slug={`parcours-${plan.id.slice(0, 8)}`}
            steps={steps}
            start={start}
            setStart={setStart}
            milestones={milestones}
            remainingMonths={remaining}
            share={false}
          />
          <p className="help">Ton rythme et ta date de début restent sur cet appareil.</p>
        </aside>
      </div>

      <section className="plan-extra" aria-label="Détails du métier">
        <div>
          <h2 className="h3">Le métier</h2>
          <p className="dim">{plan.career.description.environment}</p>
          <ul className="day-list">
            {[...plan.career.description.missions, ...plan.career.description.responsibilities].map((m) => (
              <li key={m}>{m}</li>
            ))}
          </ul>
        </div>
        <div>
          <h2 className="h3">Compétences et prérequis</h2>
          <ul className="prereq">
            {[...plan.career.description.skills, ...plan.career.prerequisites].map((s) => (
              <li className="chip" key={s}>
                {s}
              </li>
            ))}
          </ul>
          <p className="dim" style={{ marginTop: 16 }}>
            {plan.career.salary}
          </p>
        </div>
        <div>
          <h2 className="h3">Pour aller plus loin</h2>
          <ul className="res-grid single">
            {plan.career.resources.map((r) => (
              <li key={r.href}>
                <a className="res-link" href={r.href} target="_blank" rel="noopener noreferrer">
                  <span>{r.name}</span>
                  <ExternalLink size={20} aria-hidden />
                  <span className="sr-only"> (nouvel onglet)</span>
                </a>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <p className="help">
        Durées indicatives. Vérifie les exigences des formations et diplômes auprès des organismes concernés.
      </p>

      <div className="danger-zone">
        {confirm ? (
          <div className="confirm" role="alertdialog" aria-label="Confirmer la suppression">
            <span>Supprimer ce parcours et sa progression ?</span>
            <button className="btn btn--ghost btn--sm" disabled={saving} onClick={() => void remove()}>
              Oui, supprimer
            </button>
            <button className="link" disabled={saving} onClick={() => setConfirm(false)}>
              Annuler
            </button>
          </div>
        ) : (
          <button className="link dim" onClick={() => setConfirm(true)}>
            <Trash2 size={15} aria-hidden /> Supprimer ce parcours
          </button>
        )}
      </div>
    </div>
  );
}
