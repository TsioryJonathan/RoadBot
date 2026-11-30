import { ArrowRight, Check, Compass } from "lucide-react";
import { Button } from "@/components/ui";
import TopoMap, { type Milestone } from "@/components/three/TopoMap";
import type { XZ } from "@/lib/gl/terrain";

// Module-level constants: stable references, so the map is built once.
const ROUTE: XZ[] = [
  [0.2, 3.3],
  [1.4, 2.3],
  [3.1, 1.9],
  [3.5, 0.1],
  [2.1, -1.5],
  [3.3, -3.4],
  [5.4, -4.6],
];
const MILESTONES: Milestone[] = [
  { t: 0.04, label: "Tes envies", sub: "15 questions" },
  { t: 0.36, label: "4 pistes", sub: "comparées pour toi" },
  { t: 0.7, label: "Ton parcours", sub: "étape par étape" },
  { t: 0.985, label: "Ton métier", sub: "à ton rythme" },
];

const reassurance = ["Gratuit", "5 minutes", "6 parcours en libre accès"];

export default function Hero() {
  return (
    <section className="hero" aria-labelledby="hero-title">
      <TopoMap route={ROUTE} milestones={MILESTONES} className="hero-map" />
      <div className="shell hero-inner">
        <div className="hero-copy">
          <h1 id="hero-title" className="hero-title">
            <span
              className="fade-up"
              style={{ "--i": 0 } as React.CSSProperties}
            >
              Trouve ta voie.
            </span>
            <span
              className="fade-up muted"
              style={{ "--i": 1 } as React.CSSProperties}
            >
              Trace la suite.
            </span>
          </h1>
          <p
            className="lead fade-up"
            style={{ "--i": 2 } as React.CSSProperties}
          >
            Réponds à quelques questions : RoadBot te propose quatre métiers qui
            te ressemblent et le parcours, étape par étape, pour y arriver.
          </p>
          <div
            className="actions fade-up"
            style={{ "--i": 3 } as React.CSSProperties}
          >
            <Button
              href="/dashboard/roadmap/new"
              iconEnd={<ArrowRight size={18} aria-hidden />}
            >
              Commencer gratuitement
            </Button>
            <Button
              href="/boussole"
              variant="ghost"
              icon={<Compass size={18} aria-hidden />}
            >
              Essayer la boussole
            </Button>
          </div>
          <ul
            className="hero-proof fade-up"
            style={{ "--i": 4 } as React.CSSProperties}
          >
            {reassurance.map((r) => (
              <li key={r}>
                <Check size={16} aria-hidden /> {r}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
