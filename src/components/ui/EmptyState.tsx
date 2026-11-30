import type { ReactNode } from "react";

export default function EmptyState({
  icon,
  title,
  children,
  actions,
}: {
  icon?: ReactNode;
  title: string;
  children?: ReactNode;
  actions?: ReactNode;
}) {
  return (
    <section className="empty">
      {icon}
      <h2 className="h3">{title}</h2>
      {children && <p className="muted">{children}</p>}
      {actions && <div className="actions actions--center">{actions}</div>}
    </section>
  );
}
