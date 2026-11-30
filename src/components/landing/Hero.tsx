import Link from "next/link";
import { ArrowUpRight, Compass } from "lucide-react";
import RoadScene from "./RoadScene";

export default function Hero() {
  return (
    <section className="hero" id="top" aria-labelledby="hero-title">
      <RoadScene />
      <div className="shell hero-inner">
        <h1 id="hero-title">
          <span className="line">
            <span style={{ "--i": 0 } as React.CSSProperties}>Trouve</span>
          </span>
          <span className="line">
            <span style={{ "--i": 1 } as React.CSSProperties}>
              ta <span className="accent">voie.</span>
            </span>
          </span>
        </h1>
        <div className="hero-foot">
          <p className="fade-up" style={{ "--i": 2 } as React.CSSProperties}>
            Un questionnaire, quatre métiers qui te ressemblent, puis un parcours étape par étape
            avec suivi. Six parcours à explorer librement, sans compte.
          </p>
          <div className="hero-actions fade-up" style={{ "--i": 3 } as React.CSSProperties}>
            <Link href="/dashboard/roadmap/new" className="btn">
              Construire mon parcours <ArrowUpRight size={18} aria-hidden />
            </Link>
            <Link href="/boussole" className="btn btn--ghost">
              <Compass size={18} aria-hidden /> Boussole en 2 min
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
