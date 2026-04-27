import React from 'react';
import { Question } from '../../types';

interface SingleChoiceQuestionProps {
  question: Question;
  value: number | string | undefined;
  onChange: (value: number) => void;
  disabled?: boolean;
}

const SingleChoiceQuestion: React.FC<SingleChoiceQuestionProps> = ({
  question,
  value,
  onChange,
  disabled = false,
}) => {
  return (
    <div className="question-container">
      <div className="mb-3">
        <h4 className="question-title">
          {question.title}
          {question.required && <span className="text-red-500 ml-1">*</span>}
        </h4>
        {question.description && (
          <p className="text-gray-600 text-sm">{question.description}</p>
        )}
      </div>
      <div className="options-container flex flex-col gap-3">
        {question.options.map((option) => (
          <label
            key={option.id}
            className={`option-item flex items-center gap-3 p-4 border-2 rounded-lg cursor-pointer transition-all ${
              value === option.value
                ? 'border-blue-500 bg-blue-50'
                : 'border-gray-200 hover:border-gray-300 hover:bg-gray-50'
            } ${disabled ? 'opacity-60 cursor-not-allowed' : ''}`}
          >
            <input
              type="radio"
              name={`question-${question.id}`}
              value={option.value}
              checked={value === option.value}
              onChange={() => onChange(option.value)}
              disabled={disabled}
              className="w-4 h-4 text-blue-600"
            />
            <span className="option-label font-medium">{option.label}</span>
          </label>
        ))}
      </div>
    </div>
  );
};

export default SingleChoiceQuestion;
