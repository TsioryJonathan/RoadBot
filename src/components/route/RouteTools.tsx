"use client";
import { CalendarPlus, ClipboardCopy, Share2 } from "lucide-react";
import { toast } from "sonner";
import { buildIcs, download, fmtDay, schedule, type Milestone } from "@/lib/pacing";
import { useLocalState } from "@/lib/useLocalState";
import { formatMonths } from "@/data/routes";

type S = { title: string; months: number; duration: string };

const today = () => new Date().toISOString().slice(0, 10);

/** Start date + pacing + calendar export. Stored on this device only. */
export function usePacing(storageKey: string, steps: S[]) {
  const [start, setStart] = useLocalState<string>(`rb:start:${storageKey}`, "");
  const milestones: Milestone[] | null = start
    ? schedule(steps, new Date(`${start}T12:00:00`))
    : null;
  return { start, setStart, milestones };
}

export default function RouteTools({
  title,
  slug,
  steps,
  start,
  setStart,
  milestones,
  remainingMonths,
  share = true,
}: {
  title: string;
  slug: string;
  steps: S[];
  start: string;
  setStart: (v: string) => void;
  milestones: Milestone[] | null;
  remainingMonths: number;
  share?: boolean;
}) {
  const markdown = () =>
    `# ${title}\n\n` +
    steps
      .map(
        (s, i) =>
          `- [ ] ${s.title} (${s.duration})${milestones ? ` — d’ici ${fmtDay(milestones[i].end)}` : ""}`,
      )
      .join("\n");

  async function shareLink() {
    const url = location.href;
    try {
      if (navigator.share) await navigator.share({ title, url });
      else {
        await navigator.clipboard.writeText(url);
        toast.success("Lien copié");
      }
    } catch {
      /* dismissed */
    }
  }

  return (
    <div className="tools">
      <label className="field">
        <span>Je commence le</span>
        <input
          type="date"
          value={start}
          min={today()}
          onChange={(e) => setStart(e.target.value)}
        />
      </label>
      <p className="tools-note num">
        {milestones
          ? `Arrivée estimée : ${fmtDay(milestones[milestones.length - 1].end)}`
          : `Il reste environ ${formatMonths(Math.round(remainingMonths * 10) / 10)} de route.`}
      </p>
      <div className="tools-actions">
        <button
          type="button"
          className="btn btn--ghost btn--sm"
          disabled={!milestones}
          onClick={() => {
            if (!milestones) return;
            download(`${slug}.ics`, buildIcs(title, milestones, slug), "text/calendar;charset=utf-8");
            toast.success("Calendrier téléchargé");
          }}
        >
          <CalendarPlus size={16} aria-hidden /> Calendrier
        </button>
        <button
          type="button"
          className="btn btn--ghost btn--sm"
          onClick={async () => {
            try {
              await navigator.clipboard.writeText(markdown());
              toast.success("Checklist copiée");
            } catch {
              toast.error("Copie impossible");
            }
          }}
        >
          <ClipboardCopy size={16} aria-hidden /> Checklist
        </button>
        {share && (
          <button type="button" className="btn btn--ghost btn--sm" onClick={shareLink}>
            <Share2 size={16} aria-hidden /> Partager
          </button>
        )}
      </div>
      {!milestones && <p className="help">Choisis une date de début pour obtenir tes échéances.</p>}
    </div>
  );
}
