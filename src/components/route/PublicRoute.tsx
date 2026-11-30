"use client";
import { ArrowUpRight } from "lucide-react";
import { Button, StatRow } from "@/components/ui";
import { useLocalState } from "@/lib/useLocalState";
import type { Route } from "@/data/routes";
import RouteTimeline from "./RouteTimeline";
import ProgressRing from "./ProgressRing";
import RouteTools, { usePacing } from "./RouteTools";

/** Public route: progress lives on this device, no account required. */
export default function PublicRoute({ route }: { route: Route }) {
  const [completed, setCompleted] = useLocalState<number[]>(
    `rb:done:${route.slug}`,
    [],
  );
  const { start, setStart, milestones } = usePacing(route.slug, route.steps);
  const done = completed.filter((i) => i < route.steps.length);
  const remaining = route.steps.reduce(
    (n, s, i) => (done.includes(i) ? n : n + s.months),
    0,
  );

  const toggle = (i: number) =>
    setCompleted(
      done.includes(i)
        ? done.filter((n) => n !== i)
        : [...done, i].sort((a, b) => a - b),
    );

  return (
    <div className="route-layout">
      <RouteTimeline
        steps={route.steps}
        completed={done}
        onToggle={toggle}
        milestones={milestones}
      />
      <aside className="route-aside" aria-label="Ta progression">
        <ProgressRing done={done.length} total={route.steps.length} />
        <StatRow
          items={[
            {
              value: `${done.length} / ${route.steps.length}`,
              label: "étapes",
            },
          ]}
        />
        <RouteTools
          title={route.title}
          slug={route.slug}
          steps={route.steps}
          start={start}
          setStart={setStart}
          milestones={milestones}
          remainingMonths={remaining}
        />
        <p className="help">Ta progression est enregistrée sur cet appareil.</p>
        <Button
          href="/dashboard/roadmap/new"
          size="sm"
          iconEnd={<ArrowUpRight size={16} aria-hidden />}
        >
          Adapter à mon profil
        </Button>
      </aside>
    </div>
  );
}
