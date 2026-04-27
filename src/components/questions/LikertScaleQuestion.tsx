import React from 'react';
import { Question } from '../../types';

interface LikertScaleQuestionProps {
  question: Question;
  value: number | undefined;
  onChange: (value: number) => void;
  disabled?: boolean;
}

const LikertScaleQuestion: React.FC<LikertScaleQuestionProps> = ({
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
      <div className="likert-container">
        <div className="flex items-center justify-between gap-2">
          {question.options.map((option, index) => (
            <React.Fragment key={option.id}>
              <label
                className={`likert-item flex flex-col items-center gap-2 cursor-pointer transition-all ${
                  value === option.value ? 'text-blue-600' : 'text-gray-600'
                } ${disabled ? 'opacity-60 cursor-not-allowed' : ''}`}
              >
                <input
                  type="radio"
                  name={`question-${question.id}`}
                  value={option.value}
                  checked={value === option.value}
                  onChange={() => onChange(option.value)}
                  disabled={disabled}
                  className="w-5 h-5 text-blue-600"
                />
                <span className="text-sm font-medium text-center">
                  {option.label}
                </span>
              </label>
              {index < question.options.length - 1 && (
                <div className="flex-1 h-0.5 bg-gray-200" />
              )}
            </React.Fragment>
          ))}
        </div>
        <div className="flex justify-between mt-1 text-xs text-gray-500">
          {question.options.length > 0 && (
            <>
              <span>{question.options[0].label}</span>
              <span>
                {question.options[question.options.length - 1].label}
              </span>
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default LikertScaleQuestion;
