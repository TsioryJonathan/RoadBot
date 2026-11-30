import type { Metadata } from "next";
import Link from "next/link";
import Brand from "@/components/common/Brand";

export const metadata: Metadata = { title: "Page introuvable", robots: { index: false } };

export default function NotFound() {
  return (
    <main id="main-content" className="shell state-page">
      <Brand />
      <h1 className="display-sm" style={{ marginTop: "8vh" }}>
        404. Fausse route.
      </h1>
      <p className="lead dim">Cette page n’existe pas, ou plus. On reprend le bon chemin ?</p>
      <div className="hero-actions">
        <Link className="btn" href="/">
          Revenir à l’accueil
        </Link>
        <Link className="btn btn--ghost" href="/parcours">
          Voir les parcours
        </Link>
      </div>
    </main>
  );
}
