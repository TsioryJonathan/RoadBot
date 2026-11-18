"use client";
import Link from "next/link";
export default function ErrorPage({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <main id="main-content" className="workspace">
      <div className="empty-panel" role="alert">
        <h1>Un détour imprévu.</h1>
        <p>Impossible de charger cette page pour le moment.</p>
        <div className="flex gap-4 justify-center flex-wrap">
          <button className="button" onClick={reset}>
            Réessayer
          </button>
          <Link className="button button-ghost" href="/">
            Revenir à l’accueil
          </Link>
        </div>
      </div>
    </main>
  );
}
