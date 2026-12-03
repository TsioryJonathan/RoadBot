"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  BriefcaseBusiness,
  GraduationCap,
  Pencil,
  Sparkles,
} from "lucide-react";
import { Button, Notice } from "@/components/ui";
import { submitSurvey } from "@/action/SubmitSurvey";
import { questionList } from "@/data/surveyQuestion/questionList";
import type { Answers, SurveyResult as Result } from "@/lib/ai/schema";
import Results from "./Results";
import SurveyLoader from "./SurveyLoader";

type Situation = "student" | "professional";

export default function Survey() {
  const [situation, setSituation] = useState<Situation | null>(null);
  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState<Answers>({});
  const [result, setResult] = useState<{
    data: Result;
    analysisId: string;
  } | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const timer = useRef<number | null>(null);
  // Set when a question is opened from the recap: answering returns straight to it.
  const [editing, setEditing] = useState(false);

  const questions = situation ? questionList[situation] : [];
  const question = questions[step - 1];
  const answer = question ? (answers[question.id] ?? null) : null;
  const last = step === questions.length;
  const recap = situation !== null && step === questions.length + 1;
  const canNext =
    question?.type === "text" ||
    (Array.isArray(answer) ? answer.length > 0 : !!answer);

  const submit = useCallback(async () => {
    if (!situation || loading) return;
    setLoading(true);
    setError("");
    try {
      setResult(await submitSurvey({ situation, answers }));
    } catch (e) {
      setError(e instanceof Error ? e.message : "Une erreur est survenue.");
    } finally {
      setLoading(false);
    }
  }, [situation, answers, loading]);

  const advance = useCallback(() => {
    setStep((s) => (editing ? questions.length + 1 : s + 1));
    setEditing(false);
  }, [editing, questions.length]);

  const next = useCallback(() => {
    if (canNext) advance();
  }, [canNext, advance]);

  const set = (value: string | string[] | null) => {
    if (!question) return;
    setAnswers((prev) => ({ ...prev, [question.id]: value }));
    // Single choice moves on by itself (Hick's law: one decision per screen, no extra click).
    if (question.type === "single") {
      if (timer.current) clearTimeout(timer.current);
      timer.current = window.setTimeout(advance, 280);
    }
  };

  useEffect(
    () => () => void (timer.current && clearTimeout(timer.current)),
    [],
  );

  // Each screen starts at the top (recap → loader → results can be long).
  useEffect(() => {
    window.scrollTo({ top: 0 });
  }, [step, loading, result]);

  // Keyboard: 1-9 pick, Enter continue, Backspace/Left back (not while typing).
  useEffect(() => {
    if (!question || loading || result || recap) return;
    const onKey = (e: KeyboardEvent) => {
      const typing = (e.target as HTMLElement)?.tagName === "TEXTAREA";
      if (typing) return;
      const n = Number(e.key);
      if (question.options && n >= 1 && n <= question.options.length) {
        const option = question.options[n - 1];
        if (question.type === "single") set(option);
        else {
          const cur = Array.isArray(answer) ? answer : [];
          set(
            cur.includes(option)
              ? cur.filter((a) => a !== option)
              : [...cur, option],
          );
        }
      } else if (e.key === "Enter") next();
      else if (e.key === "ArrowLeft" || e.key === "Backspace")
        setStep((s) => Math.max(0, s - 1));
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  if (loading) return <SurveyLoader />;
  if (result)
    return (
      <Results
        data={result.data.jobs}
        analysisId={result.analysisId}
        onRestart={() => {
          setResult(null);
          setStep(questions.length + 1);
        }}
      />
    );

  if (step === 0)
    return (
      <section className="survey">
        <h1 className="display-sm">Tu en es où, aujourd’hui ?</h1>
        <p className="lead" style={{ marginTop: 20, maxWidth: "46ch" }}>
          On adapte les questions à ton point de départ. Quinze questions,
          environ cinq minutes, aucun choix définitif.
        </p>
        <div className="situation-grid">
          {(
            [
              {
                value: "student",
                icon: GraduationCap,
                title: "Je suis étudiant",
                text: "Je prépare mon avenir et je cherche ce qui me correspond.",
              },
              {
                value: "professional",
                icon: BriefcaseBusiness,
                title: "Je suis en activité",
                text: "J’ai envie d’évoluer, de changer de métier ou de repartir.",
              },
            ] as const
          ).map((s) => (
            <button
              key={s.value}
              className="situation"
              onClick={() => {
                if (situation !== s.value) setAnswers({});
                setSituation(s.value);
                setStep(1);
              }}
            >
              <s.icon size={30} aria-hidden />
              <strong>{s.title}</strong>
              <span>{s.text}</span>
              <ArrowUpRight size={26} aria-hidden className="go" />
            </button>
          ))}
        </div>
        <p className="help" style={{ maxWidth: "60ch" }}>
          Tes réponses sont transmises une seule fois à notre service d’IA pour
          proposer des pistes (jamais ton genre). Seuls les résultats sont
          enregistrés dans ton compte.
        </p>
      </section>
    );

  if (recap)
    return (
      <section className="survey" aria-labelledby="recap-title">
        <h1 id="recap-title" className="display-sm">
          On vérifie avant de lancer ?
        </h1>
        <p className="lead" style={{ marginTop: "var(--s4)" }}>
          L’analyse ne se lance qu’une fois : relis tes réponses, corrige ce qui
          ne va pas.
        </p>
        <dl className="recap">
          {questions.map((q, i) => {
            const a = answers[q.id];
            const text = Array.isArray(a) ? a.join(", ") : a || "—";
            return (
              <div key={q.id}>
                <dt>{q.question.replace(" (facultatif)", "")}</dt>
                <dd>
                  <span>{text}</span>
                  <button
                    className="recap-edit"
                    onClick={() => {
                      setEditing(true);
                      setStep(i + 1);
                    }}
                    aria-label={`Modifier : ${q.question}`}
                  >
                    <Pencil size={16} aria-hidden />
                  </button>
                </dd>
              </div>
            );
          })}
        </dl>
        {error && <Notice tone="error">{error}</Notice>}
        <div className="q-nav">
          <Button
            variant="ghost"
            icon={<ArrowLeft size={18} aria-hidden />}
            onClick={() => setStep(step - 1)}
          >
            Précédent
          </Button>
          <Button
            icon={<Sparkles size={18} aria-hidden />}
            onClick={() => void submit()}
          >
            {error ? "Réessayer l’analyse" : "Découvrir mes pistes"}
          </Button>
        </div>
      </section>
    );

  return (
    <section className="survey" aria-labelledby="question-title">
      <div className="q-meta num">
        <span>
          {situation === "student" ? "Études" : "Vie professionnelle"}
        </span>
        <span>
          {step} / {questions.length}
        </span>
      </div>
      <div
        className="q-road"
        role="progressbar"
        aria-label="Progression du questionnaire"
        aria-valuenow={step}
        aria-valuemin={0}
        aria-valuemax={questions.length}
      >
        <i style={{ transform: `scaleX(${step / questions.length})` }} />
        <span style={{ left: `${(step / questions.length) * 100}%` }} />
      </div>

      <div key={question.id} className="q-body">
        <h1 id="question-title" className="q-title" aria-live="polite">
          {question.question}
        </h1>
        {question.type === "text" ? (
          <>
            <textarea
              aria-labelledby="question-title"
              className="q-text"
              maxLength={1000}
              rows={5}
              value={typeof answer === "string" ? answer : ""}
              onChange={(e) => set(e.target.value)}
              placeholder="Tes envies, tes contraintes, ce que tu aimerais essayer…"
            />
            <p className="help">Facultatif · 1 000 caractères maximum</p>
          </>
        ) : (
          <>
            <div
              className="q-options"
              role="group"
              aria-labelledby="question-title"
            >
              {question.options?.map((option, i) => {
                const selected = Array.isArray(answer)
                  ? answer.includes(option)
                  : answer === option;
                return (
                  <button
                    key={option}
                    className={`q-opt ${selected ? "is-on" : ""}`}
                    aria-pressed={selected}
                    style={{ "--i": i } as React.CSSProperties}
                    onClick={() =>
                      set(
                        question.type === "single"
                          ? option
                          : selected
                            ? (Array.isArray(answer) ? answer : []).filter(
                                (a) => a !== option,
                              )
                            : [
                                ...(Array.isArray(answer) ? answer : []),
                                option,
                              ],
                      )
                    }
                  >
                    {i < 9 && <kbd aria-hidden="true">{i + 1}</kbd>}
                    {option}
                  </button>
                );
              })}
            </div>
            {question.type === "multi" && (
              <p className="help">Plusieurs réponses possibles.</p>
            )}
          </>
        )}
      </div>

      <div className="q-nav">
        <Button
          variant="ghost"
          icon={<ArrowLeft size={18} aria-hidden />}
          onClick={() => setStep(step - 1)}
        >
          Précédent
        </Button>
        <Button
          disabled={!canNext}
          onClick={next}
          iconEnd={<ArrowRight size={18} aria-hidden />}
        >
          {last ? "Relire mes réponses" : "Continuer"}
        </Button>
      </div>
    </section>
  );
}
