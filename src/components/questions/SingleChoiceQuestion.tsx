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

      {/* Options */}
      <div className="space-y-3">
        {question.options && question.options.length > 0 ? (
          question.options.map((option) => {
            const isSelected = value === option.value;
            return (
              <label
                key={option.id}
                className={`flex items-center gap-4 p-4 border-2 rounded-xl cursor-pointer transition-all duration-200 ${
                  isSelected
                    ? 'border-primary-500 bg-primary-50 ring-4 ring-primary-100 shadow-sm'
                    : 'border-secondary-200 hover:border-primary-300 hover:bg-primary-50/30'
                } ${disabled ? 'opacity-60 cursor-not-allowed' : ''}`}
              >
                {/* Radio Input */}
                <div className="relative flex-shrink-0">
                  <input
                    type="radio"
                    name={`question-${question.id}`}
                    value={option.value}
                    checked={isSelected}
                    onChange={() => onChange(option.value)}
                    disabled={disabled}
                    className="w-5 h-5 text-primary-600 border-secondary-300 focus:ring-primary-500 cursor-pointer"
                  />
                </div>

                {/* Option Label */}
                <span className="text-base font-medium text-secondary-800 flex-1">
                  {option.label}
                </span>

                {/* Selected Indicator */}
                {isSelected && (
                  <div className="flex-shrink-0 w-6 h-6 bg-primary-500 rounded-full flex items-center justify-center">
                    <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                    </svg>
                  </div>
                )}
              </label>
            );
          })
        ) : (
          /* No Options State */
          <div className="p-6 bg-secondary-50 rounded-xl text-center">
            <p className="text-secondary-500 text-sm">
              此题目暂无选项，请联系问卷制作者
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

export default SingleChoiceQuestion;
