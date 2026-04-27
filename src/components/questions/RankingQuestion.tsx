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
      <div className="mb-3">
        <h4 className="question-title">
          {question.title}
          {question.required && <span className="text-red-500 ml-1">*</span>}
        </h4>
        {question.description && (
          <p className="text-gray-600 text-sm">{question.description}</p>
        )}
        <p className="text-blue-600 text-sm mt-1">
          拖拽选项进行排序，排在前面的优先级更高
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
              className={`ranking-item flex items-center gap-4 p-4 border-2 rounded-lg transition-all ${
                draggedIndex === index
                  ? 'opacity-50 border-blue-300'
                  : dragOverIndex === index
                  ? 'border-blue-500 bg-blue-50'
                  : 'border-gray-200 bg-white hover:border-gray-300'
              } ${disabled ? 'opacity-60 cursor-not-allowed' : 'cursor-grab active:cursor-grabbing'}`}
            >
              <div className="rank-badge w-8 h-8 flex items-center justify-center bg-blue-100 text-blue-600 rounded-full font-bold text-sm">
                {index + 1}
              </div>
              <div className="drag-handle flex flex-col gap-1">
                <div className="w-4 h-0.5 bg-gray-300 rounded" />
                <div className="w-4 h-0.5 bg-gray-300 rounded" />
                <div className="w-4 h-0.5 bg-gray-300 rounded" />
              </div>
              <span className="option-label font-medium flex-1">{option.label}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default RankingQuestion;
