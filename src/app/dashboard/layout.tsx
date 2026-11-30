import type { Metadata } from "next";
import Brand from "@/components/common/Brand";
import DashboardNav from "@/components/dashboard/DashboardNav";
import SmoothScroll from "@/components/common/SmoothScroll";
import { getSession } from "@/lib/session";

export const metadata: Metadata = {
  title: { default: "Mon espace", template: "%s · RoadBot" },
  robots: { index: false, follow: false },
};

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  // Each page guards itself with its own ?next=; the layout only decorates signed-in views.
  const session = await getSession();
  if (!session) return <>{children}</>;
  return (
    <>
      <SmoothScroll />
      <header className="ws-header">
        <div className="shell ws-inner">
          <Brand />
          <DashboardNav name={session.user.name} />
        </div>
      </header>
      <main id="main-content" className="shell ws-main">
        {children}
      </main>
    </>
  );
}
