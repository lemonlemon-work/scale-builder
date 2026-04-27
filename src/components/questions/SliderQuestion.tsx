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
      <div className="mb-5">
        <h4 className="text-lg font-semibold text-secondary-900 leading-relaxed">
          {question.title}
          {question.required && <span className="text-danger-500 ml-1.5">*</span>}
        </h4>
        {question.description && (
          <p className="text-secondary-500 text-sm mt-1.5">{question.description}</p>
        )}
      </div>
      <div className="slider-container bg-secondary-50 rounded-xl p-6">
        <div className="flex items-center justify-between mb-6">
          <div className="text-center">
            <span className="text-xs text-secondary-500 block mb-1">最小值</span>
            <span className="text-base font-semibold text-secondary-600">{min}</span>
          </div>
          <div className="text-center">
            <span className="text-xs text-secondary-500 block mb-1">当前值</span>
            <span className="text-4xl font-bold text-primary-600 bg-primary-100 px-4 py-2 rounded-lg">
              {value}
            </span>
          </div>
          <div className="text-center">
            <span className="text-xs text-secondary-500 block mb-1">最大值</span>
            <span className="text-base font-semibold text-secondary-600">{max}</span>
          </div>
        </div>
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
        <div className="flex justify-between">
          {question.options.length > 0 && (
            <>
              {question.options.map((option) => (
                <span key={option.id} className="text-sm text-secondary-500 font-medium">
                  {option.label}
                </span>
              ))}
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default SliderQuestion;
