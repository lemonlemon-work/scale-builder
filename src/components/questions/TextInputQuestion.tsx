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
      <div className="text-input-container">
        <textarea
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={question.placeholder || '请输入您的回答...'}
          disabled={disabled}
          className="w-full min-h-40 p-5 border-2 border-secondary-200 rounded-xl focus:border-primary-500 focus:ring-4 focus:ring-primary-50 focus:outline-none transition-all duration-200 resize-y disabled:bg-secondary-50 disabled:opacity-60 text-base text-secondary-800 placeholder:text-secondary-400"
          rows={5}
        />
        <p className="text-xs text-secondary-400 mt-2 text-right">
          字数：{value.length} 字
        </p>
      </div>
    </div>
  );
};

export default TextInputQuestion;
