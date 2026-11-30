import type { Metadata } from "next";
import Brand from "@/components/common/Brand";

export const metadata: Metadata = { robots: { index: false, follow: false } };

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="auth-shell">
      <aside className="auth-aside" aria-hidden="false">
        <Brand />
        <div className="auth-road" aria-hidden="true">
          <i />
        </div>
        <div>
          <p className="display-sm">
            Un avenir qui te <span className="accent">ressemble.</span>
          </p>
          <p className="dim" style={{ marginTop: 16, maxWidth: "34ch" }}>
            Il y a plus d’une façon de trouver sa voie. Commençons par la tienne.
          </p>
        </div>
      </aside>
      <main id="main-content" className="auth-main">
        {children}
      </main>
    </div>
  );
}
