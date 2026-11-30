import { CircleAlert, Info, CircleCheck } from "lucide-react";
import type { ReactNode } from "react";

const icons = { info: Info, error: CircleAlert, success: CircleCheck };

/** Inline message. Errors are announced (role=alert), the rest politely. */
export default function Notice({
  tone = "info",
  children,
  action,
}: {
  tone?: keyof typeof icons;
  children: ReactNode;
  action?: ReactNode;
}) {
  const Icon = icons[tone];
  return (
    <div
      className={`notice notice--${tone}`}
      role={tone === "error" ? "alert" : "status"}
    >
      <Icon size={20} aria-hidden />
      <div>{children}</div>
      {action}
    </div>
  );
}
