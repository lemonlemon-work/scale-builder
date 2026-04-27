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
      <div className="mb-3">
        <h4 className="question-title">
          {question.title}
          {question.required && <span className="text-red-500 ml-1">*</span>}
        </h4>
        {question.description && (
          <p className="text-gray-600 text-sm">{question.description}</p>
        )}
      </div>
      <div className="text-input-container">
        <textarea
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={question.placeholder || '请输入您的回答...'}
          disabled={disabled}
          className="w-full min-h-32 p-4 border-2 border-gray-200 rounded-lg focus:border-blue-500 focus:ring-4 focus:ring-blue-50 focus:outline-none transition-all resize-y disabled:bg-gray-50 disabled:opacity-60"
          rows={4}
        />
      </div>
    </div>
  );
};

export default TextInputQuestion;
