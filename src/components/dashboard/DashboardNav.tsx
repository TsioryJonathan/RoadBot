"use client";
import { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Compass, LogOut, Route, Sparkles } from "lucide-react";
import { signOut } from "@/lib/auth-client";

const items = [
  { href: "/dashboard/my-roadmaps", label: "Mes parcours", tabLabel: "Mes parcours", Icon: Route, match: "my-roadmaps" },
  { href: "/dashboard/roadmap/new", label: "Nouvelle analyse", tabLabel: "Analyse", Icon: Sparkles, match: "/roadmap/new" },
  { href: "/parcours", label: "Explorer", tabLabel: "Explorer", Icon: Compass, match: "" },
];

export default function DashboardNav({ name }: { name: string }) {
  const pathname = usePathname();
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  return (
    <>
      <nav className="ws-nav" aria-label="Ton espace">
        {items.map((i) => (
          <Link
            key={i.href}
            href={i.href}
            aria-current={i.match && pathname.includes(i.match) ? "page" : undefined}
          >
            {i.label}
          </Link>
        ))}
      </nav>
      <nav className="tabbar" aria-label="Navigation principale">
        {items.map(({ href, tabLabel, Icon, match }) => (
          <Link
            key={href}
            href={href}
            aria-current={match && pathname.includes(match) ? "page" : undefined}
          >
            <Icon size={22} aria-hidden />
            <span>{tabLabel}</span>
          </Link>
        ))}
      </nav>
      <div className="ws-user">
        <span title={name}>{name}</span>
        <button
          aria-label="Se déconnecter"
          disabled={busy}
          onClick={async () => {
            setBusy(true);
            await signOut();
            router.replace("/login");
            router.refresh();
          }}
        >
          <LogOut size={18} aria-hidden />
        </button>
      </div>
    </>
  );
}
