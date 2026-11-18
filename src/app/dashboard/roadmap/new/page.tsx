"use client";
import { useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  GraduationCap,
  BriefcaseBusiness,
  Loader2,
} from "lucide-react";
import { submitSurvey } from "@/action/SubmitSurvey";
import { questionList } from "@/data/surveyQuestion/questionList";
import type { Answers, SurveyResult as Result } from "@/lib/ai/schema";
import QuestionStep from "@/components/survey/QuestionStep";
import SurveyResult from "@/components/survey/SurveyResult";
export default function TakeSurvey() {
  const [situation, setSituation] = useState<"student" | "professional" | null>(
    null,
  );
  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState<Answers>({});
  const [result, setResult] = useState<{
    data: Result;
    analysisId: string;
  } | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const questions = situation ? questionList[situation] : [];
  const question = questions[step - 1];
  const answer = question ? (answers[question.id] ?? null) : null;
  const canNext =
    question?.type === "text" ||
    (Array.isArray(answer) ? answer.length > 0 : !!answer);
  async function submit() {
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
  }
  if (loading)
    return (
      <section className="loading-panel" role="status" aria-live="polite">
        <Loader2 className="animate-spin" size={32} />
        <h2>On relie les points.</h2>
        <p>
          Tes réponses prennent la forme de quatre pistes et de leurs premières
          étapes. Cela peut prendre quelques instants.
        </p>
      </section>
    );
  if (result)
    return (
      <SurveyResult
        data={result.data.jobs}
        analysisId={result.analysisId}
        onRestart={() => {
          setResult(null);
          setStep(0);
        }}
      />
    );
  return (
    <section className="survey">
      {step === 0 ? (
        <>
          <p className="eyebrow">UN PARCOURS QUI PART DE TOI</p>
          <h1>
            Tu en es où,
            <br />
            aujourd’hui ?
          </h1>
          <p className="page-intro">
            Choisis ta situation. On adapte les questions à ton point de départ.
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
                className="situation-option"
                aria-pressed={situation === s.value}
                onClick={() => {
                  if (situation !== s.value) setAnswers({});
                  setSituation(s.value);
                }}
              >
                <s.icon size={28} />
                <strong>{s.title}</strong>
                <span>{s.text}</span>
              </button>
            ))}
          </div>
          <button
            className="button"
            disabled={!situation}
            onClick={() => setStep(1)}
          >
            C’est parti <ArrowUpRight size={18} />
          </button>
          <p className="help-text">
            15 questions · Environ 5 minutes · Aucun choix définitif
          </p>
          <p className="help-text">
            Tes réponses sont transmises à notre service d’IA pour proposer des
            pistes. Seuls les résultats sont enregistrés dans ton compte.
          </p>
        </>
      ) : (
        <>
          <div className="survey-meta">
            <span>
              Ton profil ·{" "}
              {situation === "student" ? "Études" : "Vie professionnelle"}
            </span>
            <span>
              Question {step} / {questions.length}
            </span>
          </div>
          <div
            className="survey-progress"
            role="progressbar"
            aria-label="Progression du questionnaire"
            aria-valuenow={step}
            aria-valuemin={0}
            aria-valuemax={questions.length}
          >
            <div style={{ width: `${(step / questions.length) * 100}%` }} />
          </div>
          <QuestionStep
            question={question}
            answer={answer}
            setAnswer={(value) =>
              setAnswers((prev) => ({ ...prev, [question.id]: value }))
            }
          />
          {error && (
            <p className="error-message" role="alert">
              {error}
            </p>
          )}
          <div className="survey-navigation">
            <button
              className="button button-ghost"
              onClick={() => {
                setStep(step - 1);
                setError("");
              }}
            >
              <ArrowLeft size={16} />
              Précédent
            </button>
            <button
              className="button"
              disabled={!canNext}
              onClick={() =>
                step === questions.length ? void submit() : setStep(step + 1)
              }
            >
              {step === questions.length
                ? error
                  ? "Réessayer l’analyse"
                  : "Découvrir mes pistes"
                : "Continuer"}
              <ArrowRight size={16} />
            </button>
          </div>
          <p className="help-text">
            Tu peux revenir sur tes réponses à tout moment avant l’analyse.
          </p>
        </>
      )}
    </section>
  );
}
