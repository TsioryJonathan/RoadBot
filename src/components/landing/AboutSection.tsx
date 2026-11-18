import { Fingerprint, Signpost, Footprints, ArrowUpRight } from "lucide-react";
import Link from "next/link";
const steps = [
  {
    icon: Fingerprint,
    title: "On part de toi.",
    text: "Tes intérêts, ta façon d’apprendre, tes contraintes. Quelques questions pour poser les bonnes bases.",
  },
  {
    icon: Signpost,
    title: "Tu explores les pistes.",
    text: "Quatre métiers expliqués, avec leurs compétences et leurs prérequis. À toi de voir ce qui résonne.",
  },
  {
    icon: Footprints,
    title: "Tu avances, étape par étape.",
    text: "Enregistre ton parcours, découvre les ressources et coche tes étapes. Sans brûler les étapes.",
  },
];
export default function AboutSection() {
  return (
    <section id="about" className="shell process-section">
      <div className="section-heading" data-reveal>
        <h2>
          Moins de flou.
          <br />
          Plus de mouvement.
        </h2>
        <p>Pas besoin d’avoir tout décidé pour commencer.</p>
      </div>
      <div className="process-layout">
        {steps.map((s, i) => (
          <article data-reveal className="process-step" key={s.title}>
            <span className="process-index">0{i + 1}</span>
            <s.icon size={30} strokeWidth={1.3} />
            <h3>{s.title}</h3>
            <p>{s.text}</p>
          </article>
        ))}
      </div>
      <Link href="/dashboard/roadmap/new" className="text-link" data-reveal>
        Faire le premier pas <ArrowUpRight size={18} />
      </Link>
    </section>
  );
}
