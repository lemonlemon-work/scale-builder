import React from 'react';
import { Question } from '../../types';

interface TextInputQuestionProps {
  question: Question;
  value: string | undefined;
  onChange: (value: string) => void;
  disabled?: boolean;
}

const TextInputQuestion: React.FC<TextInputQuestionProps> = ({
  question,
  value = '',
  onChange,
  disabled = false,
}) => {
  const charCount = value.length;
  const wordCount = value.trim() ? value.trim().split(/\s+/).length : 0;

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

      {/* Textarea */}
      <div className="space-y-3">
        <textarea
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={question.placeholder || '请输入您的回答...'}
          disabled={disabled}
          className="w-full min-h-[160px] p-5 border-2 border-secondary-200 rounded-xl focus:border-primary-500 focus:ring-4 focus:ring-primary-50 focus:outline-none transition-all duration-200 resize-y disabled:bg-secondary-50 disabled:opacity-60 text-base text-secondary-800 placeholder:text-secondary-400 leading-relaxed"
          rows={5}
        />

        {/* Stats */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <span className="text-xs text-secondary-400">
              字数：<span className="font-medium text-secondary-600">{charCount}</span>
            </span>
            <span className="text-xs text-secondary-400">
              词数：<span className="font-medium text-secondary-600">{wordCount}</span>
            </span>
          </div>
          {charCount > 0 && (
            <span className="text-xs text-primary-500 bg-primary-50 px-2 py-1 rounded">
              ✏️ 正在输入...
            </span>
          )}
        </div>
      </div>
    </div>
  );
};

export default TextInputQuestion;
