"use client";
import { CalendarPlus, ClipboardCopy, Share2 } from "lucide-react";
import { toast } from "sonner";
import { Button, Field } from "@/components/ui";
import {
  buildIcs,
  download,
  fmtDay,
  schedule,
  type Milestone,
} from "@/lib/pacing";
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
      <Field label="Je commence le">
        <input
          type="date"
          value={start}
          min={today()}
          onChange={(e) => setStart(e.target.value)}
        />
      </Field>
      <p className="tools-note num">
        {milestones
          ? `Arrivée estimée : ${fmtDay(milestones[milestones.length - 1].end)}`
          : `Il reste environ ${formatMonths(Math.round(remainingMonths * 10) / 10)} de route.`}
      </p>
      <div className="tools-actions">
        <Button
          variant="ghost"
          size="sm"
          icon={<CalendarPlus size={16} aria-hidden />}
          disabled={!milestones}
          onClick={() => {
            if (!milestones) return;
            download(
              `${slug}.ics`,
              buildIcs(title, milestones, slug),
              "text/calendar;charset=utf-8",
            );
            toast.success("Calendrier téléchargé");
          }}
        >
          Calendrier
        </Button>
        <Button
          variant="ghost"
          size="sm"
          icon={<ClipboardCopy size={16} aria-hidden />}
          onClick={async () => {
            try {
              await navigator.clipboard.writeText(markdown());
              toast.success("Checklist copiée");
            } catch {
              toast.error("Copie impossible");
            }
          }}
        >
          Checklist
        </Button>
        {share && (
          <Button
            variant="ghost"
            size="sm"
            icon={<Share2 size={16} aria-hidden />}
            onClick={shareLink}
          >
            Partager
          </Button>
        )}
      </div>
      {!milestones && (
        <p className="help">
          Choisis une date de début pour obtenir tes échéances.
        </p>
      )}
    </div>
  );
}
