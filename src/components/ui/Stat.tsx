import type { ReactNode } from "react";

export type StatItem = { value: ReactNode; label: string };

/** A row of key figures: big value, small caption. */
export default function StatRow({ items }: { items: StatItem[] }) {
  return (
    <dl className="stats">
      {items.map((s) => (
        <div className="stat" key={s.label}>
          <dt>{s.label}</dt>
          <dd className="num">{s.value}</dd>
        </div>
      ))}
    </dl>
  );
}
