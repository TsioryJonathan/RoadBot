import Link from "next/link";
import { ArrowUpRight, ArrowRight, Check, CornerDownRight } from "lucide-react";
export default function Hero() {
  return (
    <section className="hero shell" id="hero">
      <div className="hero-copy">
        <p className="eyebrow">
          <span className="tiny-route">↗</span> TON AVENIR, À TA FAÇON
        </p>
        <h1>
          Trouve ta voie.
          <br />
          <span>Trace la suite.</span>
        </h1>
        <p className="hero-description">
          Tes envies méritent un vrai plan. Découvre les métiers qui te
          ressemblent et les étapes pour y arriver.
        </p>
        <div className="hero-actions">
          <Link href="/dashboard/roadmap/new" className="button">
            Construire mon parcours <ArrowUpRight size={19} />
          </Link>
          <a className="text-link" href="#top-careers">
            Explorer les métiers <ArrowRight size={17} />
          </a>
        </div>
      </div>
      <div
        className="hero-art"
        role="img"
        aria-label="Un parcours en relief, des premiers pas jusqu’à ton futur métier"
      >
        <div className="art-grid" />
        <div className="route-sculpture">
          <div className="sculpture-line line-a" />
          <div className="sculpture-line line-b" />
          <div className="sculpture-line line-c" />
          <div className="route-block block-one">
            <span className="block-top">
              <CornerDownRight size={38} />
            </span>
            <span className="block-front" />
            <span className="block-side" />
          </div>
          <div className="route-block block-two">
            <span className="block-top">
              <Check size={36} />
            </span>
            <span className="block-front" />
            <span className="block-side" />
          </div>
          <div className="route-block block-three">
            <span className="block-top">
              <ArrowUpRight size={64} />
            </span>
            <span className="block-front" />
            <span className="block-side" />
          </div>
          <span className="art-label art-label-one">Tes premiers pas</span>
          <span className="art-label art-label-two">
            Les bonnes compétences
          </span>
          <span className="art-label art-label-three">Ta prochaine étape</span>
        </div>
        <div className="art-caption">
          <span>Un cap. Des étapes. Ton rythme.</span>
          <ArrowUpRight size={18} />
        </div>
      </div>
      <div className="hero-foot">
        <span>Études, premier emploi ou nouveau départ.</span>
        <span>Il n’y a pas qu’une seule bonne voie.</span>
      </div>
    </section>
  );
}
