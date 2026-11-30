"use client";
import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { ArrowLeft, ArrowUpRight, RotateCcw, Share2 } from "lucide-react";
import { toast } from "sonner";
import {
  compassQuestions,
  decodeAnswers,
  encodeAnswers,
  rankRoutes,
} from "@/data/compass";
import { formatMonths, totalMonths } from "@/data/routes";

/** Client-only, zero-cost orientation. Nothing leaves the browser. */
export default function Compass() {
  const [local, setAnswers] = useState<number[]>([]);
  const advancing = useRef<number | null>(null);
  const total = compassQuestions.length;
  // A shared result lives in the URL hash (#r=012345); read it without an effect.
  const hash = useSyncExternalStore(
    (cb) => {
      window.addEventListener("hashchange", cb);
      return () => window.removeEventListener("hashchange", cb);
    },
    () => location.hash,
    () => "",
  );
  const shared = decodeAnswers(new URLSearchParams(hash.slice(1)).get("r"));
  const answers = local.length === total ? local : local.length === 0 && shared ? shared : local;
  const done = answers.length === total;
  const step = answers.length;
  const q = compassQuestions[step];

  const pick = useCallback(
    (i: number) => {
      if (advancing.current) return;
      advancing.current = window.setTimeout(() => {
        advancing.current = null;
        const next = [...answers, i];
        setAnswers(next);
        if (next.length === total) {
          history.replaceState(null, "", `#r=${encodeAnswers(next)}`);
        }
      }, 260);
    },
    [answers, total],
  );

  useEffect(() => () => void (advancing.current && clearTimeout(advancing.current)), []);

  useEffect(() => {
    if (done || !q) return;
    const onKey = (e: KeyboardEvent) => {
      const n = Number(e.key);
      if (n >= 1 && n <= q.options.length) pick(n - 1);
      if ((e.key === "Backspace" || e.key === "ArrowLeft") && step > 0) setAnswers(answers.slice(0, -1));
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [done, q, pick, step, answers]);

  const restart = () => {
    setAnswers([]);
    history.replaceState(null, "", location.pathname);
  };

  if (done) {
    const ranked = rankRoutes(answers);
    const best = ranked[0];
    return (
      <section className="shell compass-result" aria-live="polite">
        <p className="dim num" style={{ marginBottom: 16 }}>
          Ta boussole pointe vers
        </p>
        <h1 className="display-sm" style={{ "--accent": best.route.accent } as React.CSSProperties}>
          {best.route.short}
          <span className="accent">.</span>
        </h1>
        <p className="lead" style={{ maxWidth: "36ch", marginTop: 20 }}>
          {best.route.tagline} {formatMonths(totalMonths(best.route))} de route, {best.route.steps.length} étapes.
        </p>
        <div className="hero-actions" style={{ marginTop: 32 }}>
          <Link href={`/parcours/${best.route.slug}`} className="btn">
            Voir le parcours <ArrowUpRight size={18} aria-hidden />
          </Link>
          <button
            className="btn btn--ghost"
            onClick={async () => {
              try {
                await navigator.clipboard.writeText(location.href);
                toast.success("Lien du résultat copié");
              } catch {
                toast.error("Copie impossible");
              }
            }}
          >
            <Share2 size={18} aria-hidden /> Partager
          </button>
          <button className="btn btn--ghost" onClick={restart}>
            <RotateCcw size={18} aria-hidden /> Recommencer
          </button>
        </div>

        <h2 className="h3" style={{ margin: "72px 0 24px" }}>
          Toutes les routes, par affinité
        </h2>
        <ol className="matches">
          {ranked.map((m, i) => (
            <li key={m.route.slug} style={{ "--accent": m.route.accent, "--i": i } as React.CSSProperties}>
              <Link href={`/parcours/${m.route.slug}`}>
                <span className="match-name">{m.route.short}</span>
                <span className="match-bar" aria-hidden="true">
                  <i style={{ width: `${Math.max(4, m.score)}%` }} />
                </span>
                <span className="match-score num">{m.score}%</span>
              </Link>
            </li>
          ))}
        </ol>

        <div className="compass-next" data-ui>
          <div>
            <h2 className="h3">Envie d’aller plus loin ?</h2>
            <p className="dim" style={{ marginTop: 8, maxWidth: "46ch" }}>
              La boussole classe six routes connues. Le questionnaire complet imagine quatre métiers
              adaptés à ton profil, avec leurs étapes.
            </p>
          </div>
          <Link href="/dashboard/roadmap/new" className="btn">
            Analyse sur-mesure <ArrowUpRight size={18} aria-hidden />
          </Link>
        </div>
        <p className="help">
          Résultat indicatif calculé dans ton navigateur : aucune réponse n’est envoyée ni enregistrée.
        </p>
      </section>
    );
  }

  return (
    <section className="shell compass-quiz" aria-labelledby="q-title">
      <div className="q-meta num">
        <span>
          Question {step + 1} / {total}
        </span>
        <button
          className="link"
          onClick={() => setAnswers(answers.slice(0, -1))}
          disabled={step === 0}
          style={{ opacity: step === 0 ? 0 : 1 }}
        >
          <ArrowLeft size={16} aria-hidden /> Précédent
        </button>
      </div>
      <div className="q-road" role="progressbar" aria-valuemin={0} aria-valuemax={total} aria-valuenow={step} aria-label="Progression">
        <i style={{ transform: `scaleX(${step / total})` }} />
        <span style={{ left: `${(step / total) * 100}%` }} />
      </div>
      <div key={step} className="q-body">
        <h1 id="q-title" className="q-title">
          {q.title}
        </h1>
        <div className="q-options" role="group" aria-labelledby="q-title">
          {q.options.map((o, i) => (
            <button
              key={o.label}
              className={`q-opt ${answers[step] === i ? "is-on" : ""}`}
              onClick={() => pick(i)}
              style={{ "--i": i } as React.CSSProperties}
            >
              <kbd aria-hidden="true">{i + 1}</kbd>
              {o.label}
            </button>
          ))}
        </div>
      </div>
      <p className="help">Raccourcis : touches 1 à {q.options.length}, flèche gauche pour revenir.</p>
    </section>
  );
}
