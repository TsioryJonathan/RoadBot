"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Trash2 } from "lucide-react";
import { toast } from "sonner";
import type { CareerSuggestion, PlanStep } from "@/lib/ai/schema";
import { fmtDay, parseMonths, schedule } from "@/lib/pacing";
import {
  BulletList,
  Button,
  ChipList,
  Notice,
  PageHeader,
  ProgressBar,
  ResourceList,
  StatRow,
} from "@/components/ui";
import RouteMap from "@/components/route/RouteMap";
import RouteTimeline from "@/components/route/RouteTimeline";
import ProgressRing from "@/components/route/ProgressRing";
import RouteTools from "@/components/route/RouteTools";
import ShareLink from "@/components/dashboard/ShareLink";
import StepAsk from "@/components/dashboard/StepAsk";

export type PlanData = {
  id: string;
  title: string;
  career: CareerSuggestion;
  completed: number[];
  startedAt: string;
  shareToken: string | null;
};

export default function PlanView({
  initial,
  market,
}: {
  initial: PlanData;
  market?: React.ReactNode;
}) {
  const router = useRouter();
  const [plan, setPlan] = useState(initial);
  const [saving, setSaving] = useState(false);
  const [confirm, setConfirm] = useState(false);
  const steps = plan.career.steps.map((s) => ({
    ...s,
    months: parseMonths(s.duration),
  }));
  const start = plan.startedAt;
  const milestones = start
    ? schedule(steps, new Date(`${start}T12:00:00`))
    : null;

  async function setStart(v: string) {
    const previous = plan.startedAt;
    setPlan((p) => ({ ...p, startedAt: v }));
    try {
      const r = await fetch(`/api/plans/${plan.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ startedAt: v || null }),
      });
      if (!r.ok) throw new Error();
    } catch {
      setPlan((p) => ({ ...p, startedAt: previous }));
      toast.error("Ta date n’a pas été enregistrée. Réessaie.");
    }
  }

  function updateStep(i: number, step: PlanStep) {
    setPlan((p) => ({
      ...p,
      career: {
        ...p.career,
        steps: p.career.steps.map((s, j) => (j === i ? step : s)),
      },
    }));
  }

  // One-time migration of the old device-only start date.
  useEffect(() => {
    if (initial.startedAt) return;
    const key = `rb:start:${initial.id}`;
    try {
      const raw = localStorage.getItem(key);
      if (!raw) return;
      const v: unknown = JSON.parse(raw);
      if (typeof v === "string" && /^\d{4}-\d{2}-\d{2}$/.test(v)) {
        void setStart(v);
      }
      localStorage.removeItem(key);
    } catch {
      /* ignore */
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  const done = plan.completed.filter((i) => i < steps.length);
  const remaining = steps.reduce(
    (n, s, i) => (done.includes(i) ? n : n + s.months),
    0,
  );
  const finished = done.length === steps.length;
  const nextIndex = steps.findIndex((_, i) => !done.includes(i));
  const nextDue = milestones && nextIndex >= 0 ? milestones[nextIndex].end : null;
  const late = nextDue ? nextDue < new Date() : false;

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
          {/* Compact progress for small screens, where the side panel moves below the steps. */}
          <div className="plan-glance" aria-label="Ta progression">
            <ProgressBar
              value={done.length}
              max={steps.length}
              label={`${done.length} étapes terminées sur ${steps.length}`}
            />
            <p className="num">
              <strong>
                {done.length} / {steps.length} étapes
              </strong>
              {nextIndex >= 0 &&
                (nextDue ? (
                  <span className={late ? "is-late" : undefined}>
                    {late ? "En retard · " : "Prochaine échéance : "}
                    {fmtDay(nextDue)}
                  </span>
                ) : (
                  <a href="#depart">Fixer ma date de départ</a>
                ))}
            </p>
          </div>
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
          renderExtra={(i) => (
            <StepAsk
              planId={plan.id}
              index={i}
              step={plan.career.steps[i]}
              onStep={(s) => updateStep(i, s)}
            />
          )}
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
            Ta date de début est enregistrée sur ton compte.
          </p>
          <ShareLink planId={plan.id} initialToken={plan.shareToken} />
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
        {market ? <div className="plan-market">{market}</div> : null}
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
