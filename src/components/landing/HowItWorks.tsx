"use client";
import { useEffect, useRef, useState } from "react";
import { Check } from "lucide-react";

const chapters = [
  {
    title: "On part de toi.",
    text: "Quinze questions sur tes envies, ta façon d’apprendre et tes contraintes. Cinq minutes, aucun choix définitif.",
  },
  {
    title: "Quatre pistes, pas une seule.",
    text: "Quatre métiers expliqués : missions, compétences, prérequis et premières étapes. Tu compares, tu choisis.",
  },
  {
    title: "Un parcours que tu coches.",
    text: "Tu enregistres une piste et tu avances étape par étape, avec les ressources et un rythme qui te convient.",
  },
];

function Fragment({ i }: { i: number }) {
  if (i === 0)
    return (
      <div className="frag" data-ui>
        <p className="frag-q">Tu te vois plutôt travailler…</p>
        {["Concentré, devant un écran", "Au contact des gens", "Dans un lieu vivant", "En alternant"].map(
          (o, k) => (
            <p key={o} className={`frag-opt ${k === 1 ? "is-on" : ""}`}>
              <span>{k === 1 && <Check size={14} aria-hidden />}</span>
              {o}
            </p>
          ),
        )}
      </div>
    );
  if (i === 1)
    return (
      <div className="frag" data-ui>
        <p className="frag-q">Exemple de pistes</p>
        {[
          ["Conseiller en insertion", "2 ans"],
          ["Éducateur spécialisé", "3 ans"],
          ["Chargé de projet associatif", "1 an"],
          ["Formateur pour adultes", "18 mois"],
        ].map(([t, d], k) => (
          <p key={t} className={`frag-opt frag-row ${k === 0 ? "is-on" : ""}`}>
            <b>{t}</b>
            <em>{d}</em>
          </p>
        ))}
      </div>
    );
  return (
    <div className="frag" data-ui>
      <p className="frag-q">Mon parcours · 3 / 5</p>
      <div className="frag-bar">
        <i style={{ width: "60%" }} />
      </div>
      {["Découvrir le métier", "Premiers contacts", "Formation de base", "Stage", "Candidatures"].map(
        (o, k) => (
          <p key={o} className={`frag-opt ${k < 3 ? "is-done" : ""}`}>
            <span>{k < 3 && <Check size={14} aria-hidden />}</span>
            {o}
          </p>
        ),
      )}
    </div>
  );
}

export default function HowItWorks() {
  const [active, setActive] = useState(0);
  const path = useRef<SVGPathElement>(null);
  const steps = useRef<(HTMLLIElement | null)[]>([]);

  useEffect(() => {
    let kill = () => {};
    let off = false;
    void Promise.all([import("gsap"), import("gsap/ScrollTrigger")]).then(
      ([{ gsap }, { ScrollTrigger }]) => {
        if (off || !path.current) return;
        gsap.registerPlugin(ScrollTrigger);
        const len = path.current.getTotalLength();
        gsap.set(path.current, { strokeDasharray: len, strokeDashoffset: len });
        const ctx = gsap.context(() => {
          gsap.to(path.current, {
            strokeDashoffset: 0,
            ease: "none",
            scrollTrigger: { trigger: ".how-steps", start: "top 60%", end: "bottom 70%", scrub: 0.6 },
          });
          steps.current.forEach((el, i) => {
            if (!el) return;
            ScrollTrigger.create({
              trigger: el,
              start: "top 55%",
              end: "bottom 55%",
              onToggle: (self) => self.isActive && setActive(i),
            });
          });
        });
        kill = () => ctx.revert();
      },
    );
    return () => {
      off = true;
      kill();
    };
  }, []);

  return (
    <div className="how-grid">
      <ol className="how-steps">
        {chapters.map((c, i) => (
          <li
            key={c.title}
            ref={(el) => {
              steps.current[i] = el;
            }}
            className={`how-step ${active === i ? "is-active" : ""}`}
          >
            <h3>{c.title}</h3>
            <p>{c.text}</p>
            <div className="how-inline" aria-hidden="true">
              <Fragment i={i} />
            </div>
          </li>
        ))}
      </ol>
      <div className="how-stage" aria-hidden="true">
        <svg className="how-road" viewBox="0 0 400 700" preserveAspectRatio="xMidYMid slice">
          <path d="M60 -20 C 60 160, 340 140, 340 320 S 80 480, 200 720" stroke="#1d201a" strokeWidth="46" />
          <path
            ref={path}
            d="M60 -20 C 60 160, 340 140, 340 320 S 80 480, 200 720"
            stroke="#ffcf1f"
            strokeWidth="6"
            strokeDasharray="1000"
          />
        </svg>
        {chapters.map((c, i) => (
          <div key={c.title} className={`how-card ${active === i ? "is-active" : ""}`}>
            <Fragment i={i} />
          </div>
        ))}
      </div>
    </div>
  );
}
