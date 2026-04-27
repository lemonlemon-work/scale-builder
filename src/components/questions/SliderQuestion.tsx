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
      <div className="mb-3">
        <h4 className="question-title">
          {question.title}
          {question.required && <span className="text-red-500 ml-1">*</span>}
        </h4>
        {question.description && (
          <p className="text-gray-600 text-sm">{question.description}</p>
        )}
      </div>
      <div className="slider-container">
        <div className="flex items-center justify-between mb-2">
          <span className="text-sm text-gray-500">{min}</span>
          <div className="text-center">
            <span className="text-3xl font-bold text-blue-600">{value}</span>
          </div>
          <span className="text-sm text-gray-500">{max}</span>
        </div>
        <div className="relative">
          <input
            type="range"
            min={min}
            max={max}
            step={step}
            value={value}
            onChange={(e) => onChange(Number(e.target.value))}
            disabled={disabled}
            className="w-full h-3 bg-gray-200 rounded-lg appearance-none cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed"
            style={{
              background: `linear-gradient(to right, #3b82f6 0%, #3b82f6 ${percentage}%, #e5e7eb ${percentage}%, #e5e7eb 100%)`,
            }}
          />
        </div>
        <div className="flex justify-between mt-2">
          {question.options.length > 0 && (
            <>
              {question.options.map((option) => (
                <span key={option.id} className="text-xs text-gray-500">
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
