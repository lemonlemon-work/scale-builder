import React from 'react';
import { Question, QuestionType } from '../../types';
import SingleChoiceQuestion from './SingleChoiceQuestion';
import MultipleChoiceQuestion from './MultipleChoiceQuestion';
import LikertScaleQuestion from './LikertScaleQuestion';
import TextInputQuestion from './TextInputQuestion';
import SliderQuestion from './SliderQuestion';
import RankingQuestion from './RankingQuestion';

interface QuestionRendererProps {
  question: Question;
  value: unknown;
  onChange: (value: unknown) => void;
  disabled?: boolean;
}

const QuestionRenderer: React.FC<QuestionRendererProps> = ({
  question,
  value,
  onChange,
  disabled = false,
}) => {
  switch (question.type) {
    case QuestionType.SINGLE_CHOICE:
      return (
        <SingleChoiceQuestion
          question={question}
          value={value as number | undefined}
          onChange={onChange as (value: number) => void}
          disabled={disabled}
        />
      );

    case QuestionType.MULTIPLE_CHOICE:
      return (
        <MultipleChoiceQuestion
          question={question}
          value={value as number[] | undefined}
          onChange={onChange as (value: number[]) => void}
          disabled={disabled}
        />
      );

    case QuestionType.LIKERT_SCALE:
      return (
        <LikertScaleQuestion
          question={question}
          value={value as number | undefined}
          onChange={onChange as (value: number) => void}
          disabled={disabled}
        />
      );

    case QuestionType.TEXT_INPUT:
      return (
        <TextInputQuestion
          question={question}
          value={value as string | undefined}
          onChange={onChange as (value: string) => void}
          disabled={disabled}
        />
      );

    case QuestionType.SLIDER:
      return (
        <SliderQuestion
          question={question}
          value={value as number | undefined}
          onChange={onChange as (value: number) => void}
          disabled={disabled}
        />
      );

    case QuestionType.RANKING:
      return (
        <RankingQuestion
          question={question}
          value={value as number[] | undefined}
          onChange={onChange as (value: number[]) => void}
          disabled={disabled}
        />
      );

    default:
      return (
        <div className="question-container">
          <div className="p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
            <p className="text-yellow-800">不支持的题目类型: {question.type}</p>
          </div>
        </div>
      );
  }
};

export default QuestionRenderer;
