"use client";
import type { ReactNode } from "react";
import { Check, Clock, ExternalLink } from "lucide-react";
import { Button } from "@/components/ui";
import type { Milestone } from "@/lib/pacing";
import { fmtMonth } from "@/lib/pacing";

export type TimelineStep = {
  title: string;
  description: string;
  duration: string;
  resources?: { name: string; href: string }[];
};

/** The route as a road: each station is a checkpoint; completed segments turn signal-yellow. */
export default function RouteTimeline({
  steps,
  completed,
  onToggle,
  disabled,
  milestones,
  renderExtra,
  readOnly,
}: {
  steps: TimelineStep[];
  completed: number[];
  onToggle?: (index: number) => void;
  disabled?: boolean;
  milestones?: Milestone[] | null;
  renderExtra?: (index: number) => ReactNode;
  /** Public view: non-interactive check marks. */
  readOnly?: boolean;
}) {
  const firstOpen = steps.findIndex((_, i) => !completed.includes(i));
  return (
    <ol className="timeline">
      {steps.map((step, i) => {
        const done = completed.includes(i);
        const current = i === firstOpen;
        return (
          <li
            key={`${i}-${step.title}`}
            className={`tl-item ${done ? "is-done" : ""} ${current ? "is-current" : ""}`}
            data-reveal
          >
            {readOnly ? (
              <span className="tl-check" aria-hidden>
                <Check size={22} strokeWidth={3} aria-hidden />
              </span>
            ) : (
              <button
                type="button"
                className="tl-check"
                role="checkbox"
                aria-checked={done}
                aria-label={`${done ? "Rouvrir" : "Terminer"} l’étape : ${step.title}`}
                disabled={disabled}
                onClick={() => onToggle?.(i)}
              >
                <Check size={22} strokeWidth={3} aria-hidden />
              </button>
            )}
            <div className="tl-body">
              <p className="tl-meta">
                <span className="num">
                  <Clock size={14} aria-hidden /> {step.duration}
                </span>
                {milestones?.[i] && (
                  <span>vers {fmtMonth(milestones[i].end)}</span>
                )}
                {current && <strong>Prochaine étape</strong>}
              </p>
              <h3>{step.title}</h3>
              {readOnly && done && <span className="sr-only">(terminée)</span>}
              <p className="tl-desc">{step.description}</p>
              {!!step.resources?.length && (
                <ul className="tl-res">
                  {step.resources.map((r) => (
                    <li key={r.href}>
                      <Button
                        href={r.href}
                        external
                        variant="text"
                        iconEnd={<ExternalLink size={14} aria-hidden />}
                      >
                        {r.name}
                      </Button>
                    </li>
                  ))}
                </ul>
              )}
              {renderExtra?.(i)}
            </div>
          </li>
        );
      })}
    </ol>
  );
}
