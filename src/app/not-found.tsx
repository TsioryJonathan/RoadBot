import Link from "next/link";
import Brand from "@/components/common/Brand";
export default function NotFound() {
  return (
    <main id="main-content" className="workspace">
      <Brand />
      <div className="empty-panel">
        <p className="eyebrow justify-center">PAGE INTROUVABLE</p>
        <h1>On reprend le bon chemin ?</h1>
        <p>Ce parcours ou cette page n’existe pas.</p>
        <Link className="button" href="/">
          Revenir à l’accueil
        </Link>
      </div>
    </main>
  );
}
