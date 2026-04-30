import React from 'react';
import { Question } from '../../types';

interface SliderQuestionProps {
  question: Question;
  value: number | undefined;
  onChange: (value: number) => void;
  disabled?: boolean;
}

const SliderQuestion: React.FC<SliderQuestionProps> = ({
  question,
  value = question.minValue || 0,
  onChange,
  disabled = false,
}) => {
  const min = question.minValue ?? 0;
  const max = question.maxValue ?? 100;
  const step = question.step ?? 1;

  const percentage = ((value - min) / (max - min)) * 100;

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

      {/* Slider Container */}
      <div className="bg-secondary-50 rounded-xl p-6">
        {/* Value Display */}
        <div className="flex items-center justify-between mb-6">
          {/* Min Value */}
          <div className="text-center flex-1">
            <p className="text-xs text-secondary-500 uppercase tracking-wide mb-1">
              最小值
            </p>
            <p className="text-lg font-semibold text-secondary-600">
              {min}
            </p>
          </div>

          {/* Current Value - More Compact */}
          <div className="text-center mx-4">
            <p className="text-xs text-secondary-500 uppercase tracking-wide mb-2">
              当前值
            </p>
            <div className="bg-primary-100 rounded-xl px-6 py-3">
              <p className="text-3xl font-bold text-primary-600">
                {value}
              </p>
            </div>
          </div>

          {/* Max Value */}
          <div className="text-center flex-1">
            <p className="text-xs text-secondary-500 uppercase tracking-wide mb-1">
              最大值
            </p>
            <p className="text-lg font-semibold text-secondary-600">
              {max}
            </p>
          </div>
        </div>

        {/* Slider Input */}
        <div className="relative mb-4">
          <input
            type="range"
            min={min}
            max={max}
            step={step}
            value={value}
            onChange={(e) => onChange(Number(e.target.value))}
            disabled={disabled}
            className="w-full h-3 bg-secondary-200 rounded-lg appearance-none cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed"
            style={{
              background: `linear-gradient(to right, #3b82f6 0%, #3b82f6 ${percentage}%, #e2e8f0 ${percentage}%, #e2e8f0 100%)`,
            }}
          />
        </div>

        {/* Option Labels (if any) */}
        {question.options && question.options.length > 0 && (
          <div className="flex justify-between pt-4 border-t border-secondary-200">
            {question.options.map((option) => (
              <span key={option.id} className="text-sm text-secondary-500 font-medium">
                {option.label}
              </span>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default SliderQuestion;
