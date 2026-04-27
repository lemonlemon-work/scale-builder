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
    : question.options.map((o) => o.value);

  const orderedOptions: Option[] = currentValues
    .map((val) => question.options.find((o) => o.value === val))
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
      <div className="mb-5">
        <h4 className="text-lg font-semibold text-secondary-900 leading-relaxed">
          {question.title}
          {question.required && <span className="text-danger-500 ml-1.5">*</span>}
        </h4>
        {question.description && (
          <p className="text-secondary-500 text-sm mt-1.5">{question.description}</p>
        )}
        <p className="text-primary-600 text-sm mt-2 bg-primary-50 inline-block px-3 py-1.5 rounded-lg">
          📍 拖拽选项进行排序，排在前面的优先级更高
        </p>
      </div>
      <div className="ranking-container">
        <div className="flex flex-col gap-3">
          {orderedOptions.map((option, index) => (
            <div
              key={option.id}
              draggable={!disabled}
              onDragStart={() => handleDragStart(index)}
              onDragOver={(e) => handleDragOver(e, index)}
              onDrop={() => handleDrop(index)}
              onDragEnd={handleDragEnd}
              className={`ranking-item flex items-center gap-4 p-4 border-2 rounded-xl transition-all duration-200 ${
                draggedIndex === index
                  ? 'opacity-50 border-primary-300 bg-primary-50/50'
                  : dragOverIndex === index
                  ? 'border-primary-500 bg-primary-50 ring-4 ring-primary-100 scale-[1.01]'
                  : 'border-secondary-200 bg-white hover:border-primary-300 hover:bg-primary-50/30'
              } ${disabled ? 'opacity-60 cursor-not-allowed' : 'cursor-grab active:cursor-grabbing'}`}
            >
              <div className="rank-badge w-9 h-9 flex items-center justify-center bg-primary-100 text-primary-600 rounded-full font-bold text-base shadow-sm">
                {index + 1}
              </div>
              <div className="drag-handle flex flex-col gap-1.5 p-1.5 rounded-lg hover:bg-secondary-100 transition-colors">
                <div className="w-5 h-0.5 bg-secondary-400 rounded" />
                <div className="w-5 h-0.5 bg-secondary-400 rounded" />
                <div className="w-5 h-0.5 bg-secondary-400 rounded" />
              </div>
              <span className="option-label text-base font-medium text-secondary-800 flex-1">
                {option.label}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default RankingQuestion;
