import React from 'react';
import { Question } from '../../types';

interface MultipleChoiceQuestionProps {
  question: Question;
  value: number[] | string[] | undefined;
  onChange: (value: number[]) => void;
  disabled?: boolean;
}

const MultipleChoiceQuestion: React.FC<MultipleChoiceQuestionProps> = ({
  question,
  value = [],
  onChange,
  disabled = false,
}) => {
  const currentValues = Array.isArray(value) ? value : [];

  const handleChange = (optionValue: number) => {
    if (currentValues.includes(optionValue)) {
      onChange(currentValues.filter((v) => v !== optionValue));
    } else {
      onChange([...currentValues, optionValue]);
    }
  };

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
      <div className="options-container flex flex-col gap-3">
        {question.options.map((option) => (
          <label
            key={option.id}
            className={`option-item flex items-center gap-4 p-4 border-2 rounded-xl cursor-pointer transition-all duration-200 ${
              currentValues.includes(option.value)
                ? 'border-primary-500 bg-primary-50 ring-4 ring-primary-100'
                : 'border-secondary-200 hover:border-primary-300 hover:bg-primary-50/50'
            } ${disabled ? 'opacity-60 cursor-not-allowed' : ''}`}
          >
            <div className="relative">
              <input
                type="checkbox"
                name={`question-${question.id}-${option.id}`}
                value={option.value}
                checked={currentValues.includes(option.value)}
                onChange={() => handleChange(option.value)}
                disabled={disabled}
                className="w-5 h-5 text-primary-600 border-secondary-300 rounded focus:ring-primary-500 cursor-pointer"
              />
            </div>
            <span className="option-label text-base font-medium text-secondary-800">
              {option.label}
            </span>
          </label>
        ))}
      </div>
    </div>
  );
};

export default MultipleChoiceQuestion;
