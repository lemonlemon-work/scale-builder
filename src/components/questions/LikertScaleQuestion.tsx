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
      {/* Question Header */}
      <div className="mb-6">
        <h4 className="text-lg font-semibold text-secondary-900 leading-relaxed mb-2">
          {question.title}
          {question.required && <span className="text-danger-500 ml-1.5">*</span>}
        </h4>
        {question.description && (
          <p className="text-secondary-500 text-sm">
            {question.description}
          </p>
        )}
      </div>

      {/* Likert Scale */}
      {question.options && question.options.length > 0 ? (
        <div className="bg-secondary-50 rounded-xl p-6">
          {/* Options Row */}
          <div className="flex items-start justify-between gap-2">
            {question.options.map((option, index) => (
              <React.Fragment key={option.id}>
                <label
                  className={`flex flex-col items-center gap-3 cursor-pointer transition-all duration-200 p-3 rounded-xl flex-1 ${
                    value === option.value
                      ? 'text-primary-600 bg-primary-100 scale-105 shadow-sm'
                      : 'text-secondary-600 hover:text-secondary-800 hover:bg-secondary-100'
                  } ${disabled ? 'opacity-60 cursor-not-allowed' : ''}`}
                >
                  {/* Radio Input */}
                  <div className="relative">
                    <input
                      type="radio"
                      name={`question-${question.id}`}
                      value={option.value}
                      checked={value === option.value}
                      onChange={() => onChange(option.value)}
                      disabled={disabled}
                      className="w-6 h-6 text-primary-600 border-secondary-300 focus:ring-primary-500 cursor-pointer"
                    />
                  </div>

                  {/* Option Label */}
                  <span className="text-sm font-medium text-center leading-tight min-w-[60px]">
                    {option.label}
                  </span>
                </label>

                {/* Connector Line */}
                {index < question.options.length - 1 && (
                  <div className="flex-shrink-0 w-4 h-0.5 bg-secondary-200 self-center mt-8" />
                )}
              </React.Fragment>
            ))}
          </div>

          {/* Min/Max Labels */}
          {question.options.length >= 2 && (
            <div className="flex justify-between mt-4 pt-4 border-t border-secondary-200">
              <span className="text-xs text-secondary-500 font-medium">
                ← {question.options[0].label}
              </span>
              <span className="text-xs text-secondary-500 font-medium">
                {question.options[question.options.length - 1].label} →
              </span>
            </div>
          )}
        </div>
      ) : (
        /* No Options State */
        <div className="p-6 bg-secondary-50 rounded-xl text-center">
          <p className="text-secondary-500 text-sm">
            此题目暂无选项，请联系问卷制作者
          </p>
        </div>
      )}
    </div>
  );
};

export default LikertScaleQuestion;
