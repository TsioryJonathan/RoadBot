"use client";
import Link from "next/link";

export default function ErrorPage({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <main id="main-content" className="shell state-page" role="alert">
      <h1 className="display-sm">Un détour imprévu.</h1>
      <p className="lead dim">Impossible de charger cette page pour le moment.</p>
      <div className="hero-actions">
        <button className="btn" onClick={reset}>
          Réessayer
        </button>
        <Link className="btn btn--ghost" href="/">
          Revenir à l’accueil
        </Link>
      </div>
    </main>
  );
}
