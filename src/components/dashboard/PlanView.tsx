"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { Trash2 } from "lucide-react";
import { toast } from "sonner";
import type { CareerSuggestion } from "@/lib/ai/schema";
import { parseMonths } from "@/lib/pacing";
import {
  BulletList,
  Button,
  ChipList,
  Notice,
  PageHeader,
  ResourceList,
  StatRow,
} from "@/components/ui";
import RouteMap from "@/components/route/RouteMap";
import RouteTimeline from "@/components/route/RouteTimeline";
import ProgressRing from "@/components/route/ProgressRing";
import RouteTools, { usePacing } from "@/components/route/RouteTools";

export type PlanData = {
  id: string;
  title: string;
  career: CareerSuggestion;
  completed: number[];
};

export default function PlanView({ initial }: { initial: PlanData }) {
  const router = useRouter();
  const [plan, setPlan] = useState(initial);
  const [saving, setSaving] = useState(false);
  const [confirm, setConfirm] = useState(false);
  const steps = plan.career.steps.map((s) => ({
    ...s,
    months: parseMonths(s.duration),
  }));
  const { start, setStart, milestones } = usePacing(plan.id, steps);
  const done = plan.completed.filter((i) => i < steps.length);
  const remaining = steps.reduce(
    (n, s, i) => (done.includes(i) ? n : n + s.months),
    0,
  );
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
      if (completed.length === steps.length)
        toast.success("Parcours terminé. Bravo !");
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
    <div className="plan-page">
      <div className="route-hero">
        <PageHeader
          crumbs={[
            { href: "/dashboard/my-roadmaps", label: "Mes parcours" },
            { label: plan.title },
          ]}
          title={plan.title}
          lead={plan.career.description.overview}
        >
          {finished && (
            <Notice tone="success">
              Toutes les étapes sont terminées. Prends le temps de mesurer le
              chemin parcouru.
            </Notice>
          )}
        </PageHeader>
        <RouteMap seed={plan.id} steps={plan.career.steps} done={done} />
      </div>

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
          <StatRow
            items={[
              { value: `${done.length} / ${steps.length}`, label: "étapes" },
            ]}
          />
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
          <p className="help">
            Ton rythme et ta date de début restent sur cet appareil.
          </p>
        </aside>
      </div>

      <section className="plan-extra" aria-label="Détails du métier">
        <div>
          <h2 className="h3">Le métier</h2>
          <p className="muted">{plan.career.description.environment}</p>
          <BulletList
            items={[
              ...plan.career.description.missions,
              ...plan.career.description.responsibilities,
            ]}
          />
        </div>
        <div>
          <h2 className="h3">Compétences et prérequis</h2>
          <ChipList
            items={[
              ...plan.career.description.skills,
              ...plan.career.prerequisites,
            ]}
            label="Compétences et prérequis"
          />
          <p className="muted">{plan.career.salary}</p>
        </div>
        <div>
          <h2 className="h3">Pour aller plus loin</h2>
          <ResourceList items={plan.career.resources} />
        </div>
      </section>

      <p className="help">
        Durées indicatives. Vérifie les exigences des formations et diplômes
        auprès des organismes concernés.
      </p>

      <div className="danger-zone">
        {confirm ? (
          <div
            className="confirm"
            role="alertdialog"
            aria-label="Confirmer la suppression"
          >
            <span>Supprimer ce parcours et sa progression ?</span>
            <Button
              variant="ghost"
              size="sm"
              disabled={saving}
              onClick={() => void remove()}
            >
              Oui, supprimer
            </Button>
            <Button
              variant="text"
              disabled={saving}
              onClick={() => setConfirm(false)}
            >
              Annuler
            </Button>
          </div>
        ) : (
          <Button
            variant="text"
            className="muted"
            icon={<Trash2 size={16} aria-hidden />}
            onClick={() => setConfirm(true)}
          >
            Supprimer ce parcours
          </Button>
        )}
      </div>
    </div>
  );
}
