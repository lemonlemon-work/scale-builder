export enum QuestionType {
  SINGLE_CHOICE = 'single_choice',
  MULTIPLE_CHOICE = 'multiple_choice',
  LIKERT_SCALE = 'likert_scale',
  TEXT_INPUT = 'text_input',
  SLIDER = 'slider',
  RANKING = 'ranking',
}

export interface Option {
  id: string;
  label: string;
  value: number;
  weight?: number;
}

export interface Question {
  id: string;
  type: QuestionType;
  title: string;
  description?: string;
  options: Option[];
  required: boolean;
  placeholder?: string;
  minValue?: number;
  maxValue?: number;
  step?: number;
  category?: string;
}

export interface Survey {
  id: string;
  title: string;
  description: string;
  createdAt: Date;
  updatedAt: Date;
  questions: Question[];
  categories?: string[];
}

export interface Answer {
  questionId: string;
  value: string | string[] | number | number[];
}

export interface SurveyResponse {
  id: string;
  surveyId: string;
  answers: Answer[];
  submittedAt: Date;
  respondentId?: string;
}

export interface CategoryScore {
  category: string;
  score: number;
  maxScore: number;
  percentage: number;
}

export interface SurveyResult {
  responseId: string;
  surveyId: string;
  totalScore: number;
  categoryScores: CategoryScore[];
  rawAnswers: Answer[];
  submittedAt: Date;
}
