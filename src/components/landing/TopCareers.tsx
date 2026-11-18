import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { careers } from "@/data/careers";
export default function TopCareers() {
  return (
    <section id="top-careers" className="shell career-section">
      <div data-reveal className="section-heading">
        <p className="eyebrow">LE CHAMP DES POSSIBLES</p>
        <h2>
          Une envie, c’est déjà
          <br />
          un point de départ.
        </h2>
        <p>
          Six parcours à explorer librement. Le tien peut commencer ailleurs.
        </p>
      </div>
      <div className="career-grid">
        {careers.map((career, i) => (
          <Link
            data-reveal
            className={`career-tile career-tile-${i}`}
            href={`/roadmap/${career.slug}`}
            key={career.slug}
          >
            <div className="career-tile-top">
              <career.icon size={25} strokeWidth={1.5} />
              <span>{career.domain}</span>
            </div>
            <h3>{career.title}</h3>
            <p>{career.description}</p>
            <span className="career-tile-bottom">
              Découvrir le parcours <ArrowUpRight size={20} />
            </span>
          </Link>
        ))}
      </div>
    </section>
  );
}
