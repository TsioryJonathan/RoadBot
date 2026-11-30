export interface SurveyQuestion {
  id: string;
  /** Short label sent to the model instead of the full question (fewer input tokens). */
  key: string;
  question: string;
  options?: string[];
  type: "single" | "multi" | "text";
}
