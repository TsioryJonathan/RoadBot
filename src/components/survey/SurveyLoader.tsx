"use client";
import { useEffect, useState } from "react";

const messages = [
  "Lecture de ton profil…",
  "Comparaison des métiers…",
  "Choix des quatre pistes…",
  "Construction des premières étapes…",
  "Vérification des ressources…",
];

export default function SurveyLoader() {
  const [i, setI] = useState(0);
  useEffect(() => {
    const t = setInterval(
      () => setI((n) => Math.min(n + 1, messages.length - 1)),
      2600,
    );
    return () => clearInterval(t);
  }, []);
  return (
    <section className="loader" role="status" aria-live="polite">
      <div className="loader-road" aria-hidden="true">
        <i />
      </div>
      <h1 className="display-sm">On relie les points.</h1>
      <p
        className="lead"
        key={i}
        style={{ animation: "fade-up .6s var(--ease) both" }}
      >
        {messages[i]}
      </p>
      <p className="help">Cela prend généralement entre 5 et 20 secondes.</p>
    </section>
  );
}
