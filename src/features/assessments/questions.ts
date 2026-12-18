import { assessmentPath } from "./draft";

export const questionsPath = (assessment: string | number, section: string | number) =>
  `${assessmentPath}/${assessment}/sections/${section}/questions` as const;

export type QuestionType = "single_choice" | "short_answer" | "written";

export type QuestionOption = {
  id: number;
  label: string | null;
  is_correct: boolean;
  image_url: string | null;
  image_alt: string | null;
};

export type Question = {
  id: number;
  position: number;
  type: QuestionType;
  prompt: string;
  points: number;
  required: boolean;
  grading_mode: "automatic" | "manual";
  accepted_answers: string[] | null;
  rubric: string | null;
  image_url: string | null;
  image_alt: string | null;
  options: QuestionOption[];
};

export type SectionQuestions = {
  assessment_title: string;
  section_title: string;
  version: number;
  questions: Question[];
};

export const questionTypes: Record<QuestionType, string> = {
  single_choice: "Single choice",
  short_answer: "Short answer",
  written: "Written response",
};
