import Link from "next/link";
import type {
  AnchorHTMLAttributes,
  ButtonHTMLAttributes,
  ReactNode,
} from "react";

type Variant = "primary" | "ghost" | "dark" | "text";
type Common = {
  variant?: Variant;
  size?: "md" | "sm";
  /** Icon placed before the label. */
  icon?: ReactNode;
  /** Icon placed after the label (animated on hover). */
  iconEnd?: ReactNode;
  className?: string;
  children?: ReactNode;
};
type AsLink = Common & { href: string; external?: boolean } & Omit<
    AnchorHTMLAttributes<HTMLAnchorElement>,
    "href" | "className" | "children"
  >;
type AsButton = Common & { href?: undefined } & Omit<
    ButtonHTMLAttributes<HTMLButtonElement>,
    "className" | "children"
  >;

export function buttonClass({
  variant = "primary",
  size = "md",
  className = "",
}: Common) {
  if (variant === "text") return `link ${className}`.trim();
  return [
    "btn",
    variant !== "primary" && `btn--${variant}`,
    size === "sm" && "btn--sm",
    className,
  ]
    .filter(Boolean)
    .join(" ");
}

/** One button for every call to action: renders a Next link, an external link or a button. */
export default function Button(props: AsLink | AsButton) {
  const { variant, size, icon, iconEnd, className, children, ...rest } = props;
  const cls = buttonClass({ variant, size, className });
  const body = (
    <>
      {icon}
      {children && <span>{children}</span>}
      {iconEnd}
    </>
  );
  if (rest.href !== undefined) {
    const { href, external, ...a } = rest as AsLink;
    return external ? (
      <a
        href={href}
        className={cls}
        target="_blank"
        rel="noopener noreferrer"
        {...a}
      >
        {body}
        <span className="sr-only"> (nouvel onglet)</span>
      </a>
    ) : (
      <Link href={href} className={cls} {...a}>
        {body}
      </Link>
    );
  }
  const { type = "button", ...b } = rest as AsButton;
  return (
    <button type={type} className={cls} {...b}>
      {body}
    </button>
  );
}
