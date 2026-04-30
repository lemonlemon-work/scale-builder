import React, { useState } from 'react';
import { Question, Option } from '../../types';

interface RankingQuestionProps {
  question: Question;
  value: number[] | string[] | undefined;
  onChange: (value: number[]) => void;
  disabled?: boolean;
}

const RankingQuestion: React.FC<RankingQuestionProps> = ({
  question,
  value,
  onChange,
  disabled = false,
}) => {
  const [draggedIndex, setDraggedIndex] = useState<number | null>(null);
  const [dragOverIndex, setDragOverIndex] = useState<number | null>(null);

  const currentValues: number[] = Array.isArray(value)
    ? value.map((v) => Number(v))
    : question.options?.map((o) => o.value) || [];

  const orderedOptions: Option[] = currentValues
    .map((val) => question.options?.find((o) => o.value === val))
    .filter((o): o is Option => o !== undefined);

  const handleDragStart = (index: number) => {
    if (disabled) return;
    setDraggedIndex(index);
  };

  const handleDragOver = (e: React.DragEvent, index: number) => {
    e.preventDefault();
    if (disabled) return;
    setDragOverIndex(index);
  };

  const handleDrop = (index: number) => {
    if (disabled || draggedIndex === null || draggedIndex === index) {
      setDraggedIndex(null);
      setDragOverIndex(null);
      return;
    }

    const newValues = [...currentValues];
    const [removed] = newValues.splice(draggedIndex, 1);
    newValues.splice(index, 0, removed);
    onChange(newValues);

    setDraggedIndex(null);
    setDragOverIndex(null);
  };

  const handleDragEnd = () => {
    setDraggedIndex(null);
    setDragOverIndex(null);
  };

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
        <p className="text-primary-600 text-sm mt-3 bg-primary-50 inline-block px-4 py-2 rounded-lg">
          📍 拖拽选项进行排序，排在前面的优先级更高
        </p>
      </div>

      {/* Ranking Options */}
      {question.options && question.options.length > 0 ? (
        <div className="space-y-3">
          {orderedOptions.map((option, index) => (
            <div
              key={option.id}
              draggable={!disabled}
              onDragStart={() => handleDragStart(index)}
              onDragOver={(e) => handleDragOver(e, index)}
              onDrop={() => handleDrop(index)}
              onDragEnd={handleDragEnd}
              className={`flex items-center gap-4 p-4 border-2 rounded-xl transition-all duration-200 ${
                draggedIndex === index
                  ? 'opacity-50 border-primary-300 bg-primary-50/50 scale-[0.98]'
                  : dragOverIndex === index
                  ? 'border-primary-500 bg-primary-50 ring-4 ring-primary-100 scale-[1.01] shadow-md'
                  : 'border-secondary-200 bg-white hover:border-primary-300 hover:bg-primary-50/30'
              } ${disabled ? 'opacity-60 cursor-not-allowed' : 'cursor-grab active:cursor-grabbing'}`}
            >
              {/* Rank Badge */}
              <div className="w-10 h-10 flex items-center justify-center bg-primary-100 text-primary-600 rounded-full font-bold text-lg flex-shrink-0 shadow-sm">
                {index + 1}
              </div>

              {/* Drag Handle */}
              <div className="flex flex-col gap-1.5 p-2 rounded-lg hover:bg-secondary-100 transition-colors flex-shrink-0">
                <div className="w-5 h-0.5 bg-secondary-400 rounded" />
                <div className="w-5 h-0.5 bg-secondary-400 rounded" />
                <div className="w-5 h-0.5 bg-secondary-400 rounded" />
              </div>

              {/* Option Label */}
              <span className="text-base font-medium text-secondary-800 flex-1">
                {option.label}
              </span>

              {/* Arrow Indicator */}
              {!disabled && (
                <div className="text-secondary-300 flex-shrink-0">
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16V4m0 0L3 8m4-4l4 4m6 0v12m0 0l4-4m-4 4l-4-4" />
                  </svg>
                </div>
              )}
            </div>
          ))}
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

export default RankingQuestion;
