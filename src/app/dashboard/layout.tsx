"use client";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect } from "react";
import { LogOut, Loader2 } from "lucide-react";
import { signOut, useSession } from "@/lib/auth-client";
import Brand from "@/components/common/Brand";
export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { data: session, isPending } = useSession();
  const router = useRouter();
  const pathname = usePathname();
  useEffect(() => {
    if (!isPending && !session) router.replace("/login");
  }, [session, isPending, router]);
  if (!session)
    return (
      <main id="main-content" className="loading-panel" role="status">
        <Loader2 className="animate-spin" />
        <p>
          {isPending
            ? "Ouverture de ton espace…"
            : "Redirection vers la connexion…"}
        </p>
      </main>
    );
  return (
    <>
      <header className="workspace-header">
        <Brand />
        <nav aria-label="Ton espace">
          <Link
            href="/dashboard/my-roadmaps"
            aria-current={pathname.includes("my-roadmaps") ? "page" : undefined}
          >
            Mes parcours
          </Link>
          <Link
            href="/dashboard/roadmap/new"
            aria-current={pathname.includes("/new") ? "page" : undefined}
          >
            Nouveau parcours
          </Link>
          <Link href="/#top-careers">Explorer les métiers</Link>
        </nav>
        <div className="workspace-user">
          <span>{session.user.name}</span>
          <button
            aria-label="Se déconnecter"
            onClick={async () => {
              await signOut();
              router.replace("/login");
            }}
          >
            <LogOut size={18} />
          </button>
        </div>
      </header>
      <main id="main-content" className="workspace">
        {children}
      </main>
    </>
  );
}
