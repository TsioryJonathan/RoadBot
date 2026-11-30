import Link from "next/link";
import { routes } from "@/data/routes";
import Brand from "./Brand";

export default function Footer() {
  return (
    <footer className="footer">
      <div className="shell">
        <div className="footer-top">
          <div>
            <Brand />
            <p style={{ marginTop: 20 }}>Le chemin se construit en avançant.</p>
          </div>
          <div className="footer-cols">
            <div>
              <h4>Parcours</h4>
              <ul>
                {routes.slice(0, 4).map((r) => (
                  <li key={r.slug}>
                    <Link href={`/parcours/${r.slug}`}>{r.short}</Link>
                  </li>
                ))}
                <li>
                  <Link href="/parcours">Tous les parcours</Link>
                </li>
              </ul>
            </div>
            <div>
              <h4>Outils</h4>
              <ul>
                <li>
                  <Link href="/boussole">Boussole gratuite</Link>
                </li>
                <li>
                  <Link href="/dashboard/roadmap/new">Analyse sur-mesure</Link>
                </li>
                <li>
                  <Link href="/dashboard/my-roadmaps">Mon espace</Link>
                </li>
              </ul>
            </div>
            <div>
              <h4>Infos</h4>
              <ul>
                <li>
                  <Link href="/#methode">Méthode et IA</Link>
                </li>
                <li>
                  <Link href="/#questions">Questions fréquentes</Link>
                </li>
                <li>
                  <Link href="/login">Se connecter</Link>
                </li>
              </ul>
            </div>
          </div>
        </div>
        <p className="footer-word" aria-hidden="true">
          roadbot<span>.</span>
        </p>
        <div className="footer-legal">
          <span>© {new Date().getFullYear()} RoadBot. Projet indépendant.</span>
          <span>Les suggestions sont indicatives : vérifie toujours auprès des organismes officiels.</span>
        </div>
      </div>
    </footer>
  );
}
