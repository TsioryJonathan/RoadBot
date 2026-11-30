import type { ReactNode } from "react";

/**
 * A page section with an optional heading block.
 * `tone` swaps the whole field colour; `split` puts the lead beside the title on wide screens.
 */
export default function Section({
  id,
  title,
  lead,
  tone = "default",
  split = true,
  flush = false,
  className = "",
  children,
}: {
  id?: string;
  title?: ReactNode;
  lead?: ReactNode;
  tone?: "default" | "raised" | "signal";
  split?: boolean;
  /** Remove the top padding (when the previous section already provides it). */
  flush?: boolean;
  className?: string;
  children?: ReactNode;
}) {
  const headingId = id ? `${id}-title` : undefined;
  return (
    <section
      id={id}
      aria-labelledby={title ? headingId : undefined}
      className={`section section--${tone} ${flush ? "section--flush" : ""} ${className}`.trim()}
    >
      <div className="shell">
        {title && (
          <header
            className={`sec-head ${split && lead ? "sec-head--split" : ""}`}
            data-reveal
          >
            <h2 className="h2" id={headingId}>
              {title}
            </h2>
            {lead && <p className="sec-lead">{lead}</p>}
          </header>
        )}
        {children}
      </div>
    </section>
  );
}
