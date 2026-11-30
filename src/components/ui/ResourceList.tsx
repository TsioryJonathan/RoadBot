import { ArrowUpRight } from "lucide-react";

export type Resource = { name: string; href: string; note?: string };

/** Large external-link tiles for learning resources. */
export default function ResourceList({ items }: { items: Resource[] }) {
  return (
    <ul className="resources">
      {items.map((r) => (
        <li key={r.href}>
          <a
            href={r.href}
            target="_blank"
            rel="noopener noreferrer"
            className="resource"
          >
            <span>
              <b>{r.name}</b>
              {r.note && <small>{r.note}</small>}
            </span>
            <ArrowUpRight size={20} aria-hidden />
            <span className="sr-only"> (nouvel onglet)</span>
          </a>
        </li>
      ))}
    </ul>
  );
}
