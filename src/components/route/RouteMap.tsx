"use client";
import { useMemo } from "react";
import TopoMap, { type Milestone } from "@/components/three/TopoMap";
import type { XZ } from "@/lib/gl/terrain";
import { useLocalState } from "@/lib/useLocalState";

/** Deterministic winding route for a list of steps (same seed → same map). */
export function routeShape(seed: string, stops: number): XZ[] {
  let h = 2166136261;
  for (const c of seed) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
  const rnd = () =>
    (h = Math.imul(h ^ (h >>> 15), 2246822507) >>> 0) / 4294967295;
  const n = Math.max(4, stops + 1);
  return Array.from({ length: n }, (_, i): XZ => {
    const f = i / (n - 1);
    // Zig-zag across the map so labels never stack on top of each other.
    const side = i % 2 === 0 ? -1 : 1;
    return [
      side * (1.5 + rnd() * 0.6) + (f - 0.5) * 1.2,
      2.2 - f * 4.4 + (rnd() - 0.5) * 0.4,
    ];
  });
}

/** A career's steps drawn as a route on a topographic map. */
export default function RouteMap({
  seed,
  steps,
  done,
  progressKey,
}: {
  seed: string;
  steps: { title: string; duration: string }[];
  /** Completed step indexes (server progress). */
  done?: number[];
  /** Or read them from this device (public routes). */
  progressKey?: string;
}) {
  const [local] = useLocalState<number[]>(progressKey ?? "rb:none", []);
  const completed = (done ?? (progressKey ? local : null))?.filter(
    (i) => i < steps.length,
  );
  const route = useMemo(
    () => routeShape(seed, steps.length),
    [seed, steps.length],
  );
  const milestones = useMemo<Milestone[]>(
    () =>
      steps.map((s, i) => ({
        t: steps.length < 2 ? 1 : 0.03 + (i / (steps.length - 1)) * 0.95,
        label: s.title.length > 28 ? `${s.title.slice(0, 26)}…` : s.title,
        sub: s.duration,
      })),
    [steps],
  );
  // Draw up to the next open step: the map says "you are here".
  let progress = 1;
  if (completed) {
    const next = steps.findIndex((_, i) => !completed.includes(i));
    progress = next < 0 ? 1 : milestones[next].t;
  }
  return (
    <div className="route-map">
      <TopoMap
        route={route}
        milestones={milestones}
        framing="panel"
        intro={2600}
        progress={progress}
      />
    </div>
  );
}
