import { Check } from "lucide-react";
import type { SurveyQuestion } from "@/types/SurveyQuestion.type";
export default function QuestionStep({
  question,
  answer,
  setAnswer,
}: {
  question: SurveyQuestion;
  answer: string | string[] | null;
  setAnswer: (value: string | string[] | null) => void;
  savedAnswers?: Record<string, string | string[] | null>;
}) {
  return (
    <div>
      <h2 className="question-title" id="question-title" aria-live="polite">
        {question.question}
      </h2>
      {question.type === "text" ? (
        <>
          <textarea
            aria-labelledby="question-title"
            maxLength={1000}
            value={typeof answer === "string" ? answer : ""}
            onChange={(e) => setAnswer(e.target.value)}
            rows={5}
            placeholder="Tes envies, tes contraintes, ce que tu aimerais essayer…"
          />
          <p className="help-text">Facultatif · 1 000 caractères maximum</p>
        </>
      ) : (
        <>
          <div
            className="answer-grid"
            role="group"
            aria-labelledby="question-title"
          >
            {question.options?.map((option) => {
              const selected = Array.isArray(answer)
                ? answer.includes(option)
                : answer === option;
              return (
                <button
                  key={option}
                  className="answer-option"
                  aria-pressed={selected}
                  onClick={() =>
                    setAnswer(
                      question.type === "single"
                        ? option
                        : selected
                          ? (Array.isArray(answer) ? answer : []).filter(
                              (a) => a !== option,
                            )
                          : [...(Array.isArray(answer) ? answer : []), option],
                    )
                  }
                >
                  <span className="answer-check">
                    {selected && <Check size={12} />}
                  </span>
                  {option}
                </button>
              );
            })}
          </div>
          {question.type === "multi" && (
            <p className="help-text">Plusieurs réponses possibles.</p>
          )}
        </>
      )}
    </div>
  );
}
