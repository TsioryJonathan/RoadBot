"use client";
import { useEffect, useId, useRef, useState } from "react";
import { Sparkles } from "lucide-react";
import { toast } from "sonner";
import type { PlanStep } from "@/lib/ai/schema";
import { Button, Field } from "@/components/ui";

type Busy = null | "explain" | "adapt";

export default function StepAsk({
  planId,
  index,
  step,
  onStep,
}: {
  planId: string;
  index: number;
  step: PlanStep;
  onStep: (step: PlanStep) => void;
}) {
  const panelId = useId();
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState<Busy>(null);
  const [note, setNote] = useState("");
  const ctrl = useRef<AbortController | null>(null);

  useEffect(() => () => ctrl.current?.abort(), []);

  async function call(kind: "explain" | "adapt") {
    const c = new AbortController();
    ctrl.current = c;
    setBusy(kind);
    try {
      const r = await fetch(`/api/plans/${planId}/steps/${index}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(
          kind === "explain" ? { kind } : { kind, note: note.trim() },
        ),
        signal: c.signal,
      });
      const data = (await r.json().catch(() => ({}))) as {
        step?: PlanStep;
        error?: string;
      };
      if (!r.ok || !data.step) {
        toast.error(data.error ?? "Une erreur est survenue. Réessaie.");
        return;
      }
      onStep(data.step);
      if (kind === "adapt") {
        setNote("");
        toast.success("Étape adaptée.");
      }
    } catch (e) {
      if (c.signal.aborted) return;
      toast.error(
        e instanceof Error && e.message
          ? "Connexion impossible. Réessaie."
          : "Une erreur est survenue. Réessaie.",
      );
    } finally {
      if (!c.signal.aborted) setBusy(null);
    }
  }

  const loading = busy !== null;

  return (
    <div className="ask">
      <Button
        variant="text"
        icon={<Sparkles size={16} aria-hidden />}
        aria-expanded={open}
        aria-controls={panelId}
        onClick={() => setOpen((o) => !o)}
      >
        Demander à l’IA
      </Button>
      {open && (
        <div className="ask-panel" id={panelId}>
          {step.explain && (
            <p className="ask-answer" aria-live="polite">
              {step.explain}
            </p>
          )}
          {!step.explain && (
            <Button
              variant="ghost"
              size="sm"
              disabled={loading}
              onClick={() => void call("explain")}
            >
              {busy === "explain" ? "Réflexion…" : "Explique-moi cette étape"}
            </Button>
          )}
          <form
            className="ask-form"
            onSubmit={(e) => {
              e.preventDefault();
              if (note.trim().length >= 3 && !loading) void call("adapt");
            }}
          >
            <Field label="Adapter à ma situation">
              <textarea
                rows={3}
                maxLength={300}
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder="Ex. : je travaille à plein temps, je n’ai pas le bac…"
              />
            </Field>
            <Button
              type="submit"
              size="sm"
              disabled={loading || note.trim().length < 3}
            >
              {busy === "adapt" ? "Réflexion…" : "Adapter l’étape"}
            </Button>
          </form>
        </div>
      )}
    </div>
  );
}
