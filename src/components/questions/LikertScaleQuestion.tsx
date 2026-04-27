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
      <div className="mb-5">
        <h4 className="text-lg font-semibold text-secondary-900 leading-relaxed">
          {question.title}
          {question.required && <span className="text-danger-500 ml-1.5">*</span>}
        </h4>
        {question.description && (
          <p className="text-secondary-500 text-sm mt-1.5">{question.description}</p>
        )}
      </div>
      <div className="likert-container">
        <div className="bg-secondary-50 rounded-xl p-6">
          <div className="flex items-center justify-between gap-3">
            {question.options.map((option, index) => (
              <React.Fragment key={option.id}>
                <label
                  className={`likert-item flex flex-col items-center gap-3 cursor-pointer transition-all duration-200 p-3 rounded-lg ${
                    value === option.value
                      ? 'text-primary-600 bg-primary-100 scale-105'
                      : 'text-secondary-600 hover:text-secondary-800 hover:bg-secondary-100'
                  } ${disabled ? 'opacity-60 cursor-not-allowed' : ''}`}
                >
                  <input
                    type="radio"
                    name={`question-${question.id}`}
                    value={option.value}
                    checked={value === option.value}
                    onChange={() => onChange(option.value)}
                    disabled={disabled}
                    className="w-6 h-6 text-primary-600 border-secondary-300 focus:ring-primary-500 cursor-pointer"
                  />
                  <span className="text-sm font-medium text-center leading-tight min-w-[60px]">
                    {option.label}
                  </span>
                </label>
                {index < question.options.length - 1 && (
                  <div className="flex-1 h-0.5 bg-secondary-200" />
                )}
              </React.Fragment>
            ))}
          </div>
          <div className="flex justify-between mt-4 text-xs text-secondary-500 px-3">
            {question.options.length > 0 && (
              <>
                <span className="font-medium">{question.options[0].label}</span>
                <span className="font-medium">
                  {question.options[question.options.length - 1].label}
                </span>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default LikertScaleQuestion;
