import Link from "next/link";
import type { ReactNode } from "react";

/** Title block shared by every inner page: breadcrumb, title, lead, actions and meta. */
export default function PageHeader({
  crumbs,
  title,
  lead,
  actions,
  children,
}: {
  crumbs?: { href?: string; label: string }[];
  title: ReactNode;
  lead?: ReactNode;
  actions?: ReactNode;
  children?: ReactNode;
}) {
  return (
    <header className="page-head">
      {crumbs && (
        <nav aria-label="Fil d’Ariane" className="crumbs">
          {crumbs.map((c, i) => (
            <span key={c.label}>
              {i > 0 && <span aria-hidden="true">/</span>}
              {c.href ? (
                <Link href={c.href}>{c.label}</Link>
              ) : (
                <span aria-current="page">{c.label}</span>
              )}
            </span>
          ))}
        </nav>
      )}
      <div className="page-head-row">
        <div className="page-head-text">
          <h1 className="h1">{title}</h1>
          {lead && <p className="lead">{lead}</p>}
        </div>
        {actions && <div className="page-head-actions">{actions}</div>}
      </div>
      {children}
    </header>
  );
}
