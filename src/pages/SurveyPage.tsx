import React, { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useSurveyStore } from '../store/surveyStore';
import { Question, SurveyResult, Answer } from '../types';
import { QuestionRenderer } from '../components/questions';

const SurveyPage: React.FC = () => {
  const { surveyId } = useParams<{ surveyId: string }>();
  const navigate = useNavigate();
  
  const { getSurveyById, startResponse, updateAnswer, submitResponse } = useSurveyStore();

  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [answers, setAnswers] = useState<Map<string, Answer['value']>>(new Map());
  const [errors, setErrors] = useState<Set<string>>(new Set());
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [result, setResult] = useState<SurveyResult | null>(null);

  const survey = surveyId ? getSurveyById(surveyId) : undefined;

  useEffect(() => {
    if (surveyId && !survey) {
      navigate('/surveys');
    }
  }, [surveyId, survey, navigate]);

  useEffect(() => {
    if (survey) {
      startResponse(survey.id);
    }
  }, [survey, startResponse]);

  const currentQuestion: Question | undefined =
    survey?.questions[currentQuestionIndex];

  const totalQuestions = survey?.questions.length || 0;
  const isFirstQuestion = currentQuestionIndex === 0;
  const isLastQuestion = currentQuestionIndex === totalQuestions - 1;

  const validateCurrentQuestion = useCallback(() => {
    if (!currentQuestion) return true;

    if (!currentQuestion.required) return true;

    const answer = answers.get(currentQuestion.id);
    let isValid = true;

    if (answer === undefined || answer === null) {
      isValid = false;
    } else if (typeof answer === 'string' && answer.trim() === '') {
      isValid = false;
    } else if (Array.isArray(answer) && answer.length === 0) {
      isValid = false;
    }

    setErrors((prev) => {
      const newErrors = new Set(prev);
      if (!isValid) {
        newErrors.add(currentQuestion.id);
      } else {
        newErrors.delete(currentQuestion.id);
      }
      return newErrors;
    });

    return isValid;
  }, [currentQuestion, answers]);

  const handleAnswerChange = (value: Answer['value']) => {
    if (!currentQuestion) return;

    const newAnswers = new Map(answers);
    if (value === undefined || value === null || value === '') {
      newAnswers.delete(currentQuestion.id);
    } else {
      newAnswers.set(currentQuestion.id, value);
    }
    setAnswers(newAnswers);
    updateAnswer(currentQuestion.id, value);

    setErrors((prev) => {
      const newErrors = new Set(prev);
      newErrors.delete(currentQuestion.id);
      return newErrors;
    });
  };

  const handleNext = () => {
    if (!validateCurrentQuestion()) return;

    if (isLastQuestion) {
      handleSubmit();
    } else {
      setCurrentQuestionIndex((prev) => prev + 1);
    }
  };

  const handlePrev = () => {
    if (!isFirstQuestion) {
      setCurrentQuestionIndex((prev) => prev - 1);
    }
  };

  const handleSubmit = async () => {
    if (!validateCurrentQuestion()) return;

    setIsSubmitting(true);

    try {
      const surveyResult = submitResponse();
      setResult(surveyResult);
    } catch (error) {
      console.error('提交失败:', error);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleJumpToQuestion = (index: number) => {
    setCurrentQuestionIndex(index);
  };

  const currentAnswer = currentQuestion ? answers.get(currentQuestion.id) : undefined;

  if (!survey) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-secondary-500">加载中...</div>
      </div>
    );
  }

  if (result) {
    return (
      <div className="survey-results-page py-8 sm:py-12 bg-secondary-50 min-h-screen">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Success Header */}
          <div className="bg-white rounded-2xl shadow-card border border-secondary-200 text-center p-8 sm:p-12 mb-8">
            <div className="w-20 h-20 mx-auto mb-6 bg-success-50 rounded-full flex items-center justify-center">
              <svg className="w-10 h-10 text-success-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
              </svg>
            </div>
            <h1 className="text-3xl font-bold text-secondary-900 mb-3">
              提交成功！
            </h1>
            <p className="text-lg text-secondary-500">
              您的回答已保存，感谢您的参与
            </p>
          </div>

          {/* Score Overview */}
          <div className="bg-white rounded-2xl shadow-card border border-secondary-200 p-6 sm:p-8 mb-8">
            <h2 className="text-xl font-semibold text-secondary-900 mb-6 flex items-center gap-2">
              <svg className="w-6 h-6 text-primary-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
              </svg>
              得分概览
            </h2>
            
            {/* Total Score Card */}
            <div className="bg-gradient-to-br from-primary-50 to-primary-100 rounded-xl p-6 mb-8 text-center">
              <p className="text-sm text-secondary-500 mb-2 uppercase tracking-wide font-medium">
                总得分
              </p>
              <p className="text-5xl font-bold text-primary-600 mb-2">
                {result.totalScore}
              </p>
            </div>

            {/* Category Scores */}
            {result.categoryScores.length > 0 && (
              <div>
                <h3 className="text-base font-semibold text-secondary-700 mb-4">
                  分类得分
                </h3>
                <div className="space-y-5">
                  {result.categoryScores.map((categoryScore) => (
                    <div key={categoryScore.category} className="bg-secondary-50 rounded-xl p-5">
                      <div className="flex items-center justify-between mb-3">
                        <span className="font-semibold text-secondary-800">
                          {categoryScore.category}
                        </span>
                        <span className="text-sm text-secondary-600 bg-white px-3 py-1 rounded-lg">
                          {categoryScore.score} / {categoryScore.maxScore}
                        </span>
                      </div>
                      <div className="w-full bg-secondary-200 rounded-full h-3.5 overflow-hidden">
                        <div
                          className="bg-gradient-to-r from-primary-500 to-primary-600 h-full rounded-full transition-all duration-700 ease-out"
                          style={{ width: `${Math.min(categoryScore.percentage, 100)}%` }}
                        />
                      </div>
                      <p className="text-right text-sm text-secondary-500 mt-2">
                        {categoryScore.percentage.toFixed(1)}%
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Action Buttons */}
          <div className="flex flex-col sm:flex-row justify-center gap-4">
            <button
              onClick={() => navigate('/surveys')}
              className="inline-flex items-center justify-center gap-2 px-6 py-3 bg-white text-secondary-700 font-medium rounded-xl border-2 border-secondary-200 hover:bg-secondary-50 hover:border-secondary-300 transition-all"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
              </svg>
              返回问卷列表
            </button>
            <button
              onClick={() => navigate('/builder')}
              className="inline-flex items-center justify-center gap-2 px-6 py-3 bg-primary-600 text-white font-medium rounded-xl hover:bg-primary-700 transition-all shadow-lg shadow-primary-200"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
              </svg>
              创建新问卷
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="survey-page min-h-screen bg-secondary-50">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-10">
        {/* Survey Header */}
        <div className="mb-8">
          <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4 mb-6">
            <div className="flex-1">
              <h1 className="text-2xl sm:text-3xl font-bold text-secondary-900 mb-2">
                {survey.title}
              </h1>
              {survey.description && (
                <p className="text-secondary-600 text-base leading-relaxed">
                  {survey.description}
                </p>
              )}
            </div>
            <div className="flex-shrink-0">
              <div className="bg-white px-4 py-2 rounded-xl border border-secondary-200 shadow-sm">
                <span className="text-sm text-secondary-500">题目</span>
                <span className="ml-2 text-lg font-bold text-primary-600">
                  {currentQuestionIndex + 1}
                </span>
                <span className="text-secondary-400 mx-1">/</span>
                <span className="text-lg font-semibold text-secondary-600">
                  {totalQuestions}
                </span>
              </div>
            </div>
          </div>

          {/* Progress Bar */}
          <div className="relative">
            <div className="w-full bg-secondary-200 rounded-full h-2.5 overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-primary-500 to-primary-600 rounded-full transition-all duration-500 ease-out"
                style={{
                  width: `${((currentQuestionIndex + 1) / totalQuestions) * 100}%`,
                }}
              />
            </div>
            <div className="flex justify-between mt-2 text-xs text-secondary-400">
              <span>开始</span>
              <span>{Math.round(((currentQuestionIndex + 1) / totalQuestions) * 100)}%</span>
              <span>完成</span>
            </div>
          </div>
        </div>

        {/* Question Card */}
        <div className="bg-white rounded-2xl shadow-card border border-secondary-200 p-6 sm:p-8 mb-8">
          {currentQuestion && (
            <div className="animate-fade-in">
              <QuestionRenderer
                question={currentQuestion}
                value={currentAnswer}
                onChange={handleAnswerChange}
              />

              {/* Error Message */}
              {errors.has(currentQuestion.id) && (
                <div className="mt-6 p-4 bg-danger-50 border-2 border-danger-200 rounded-xl flex items-start gap-3">
                  <svg className="w-5 h-5 text-danger-500 flex-shrink-0 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                  </svg>
                  <p className="text-danger-700 text-sm font-medium">
                    此题为必答题，请完成后继续
                  </p>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Navigation Bar */}
        <div className="bg-white rounded-2xl shadow-card border border-secondary-200 p-4 sm:p-6">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
            {/* Prev Button */}
            <button
              onClick={handlePrev}
              disabled={isFirstQuestion}
              className={`inline-flex items-center gap-2 px-5 py-3 rounded-xl font-medium transition-all ${
                isFirstQuestion
                  ? 'bg-secondary-100 text-secondary-400 cursor-not-allowed'
                  : 'bg-secondary-100 text-secondary-700 hover:bg-secondary-200'
              }`}
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
              </svg>
              上一题
            </button>

            {/* Question Indicators */}
            <div className="flex flex-wrap items-center justify-center gap-2">
              {survey.questions.map((_, index) => (
                <button
                  key={index}
                  onClick={() => handleJumpToQuestion(index)}
                  className={`w-10 h-10 rounded-lg text-sm font-semibold transition-all duration-200 ${
                    index === currentQuestionIndex
                      ? 'bg-primary-600 text-white shadow-lg shadow-primary-200 scale-110'
                      : answers.has(survey.questions[index].id)
                      ? 'bg-primary-100 text-primary-700 hover:bg-primary-200'
                      : 'bg-secondary-100 text-secondary-500 hover:bg-secondary-200 hover:text-secondary-700'
                  }`}
                >
                  {index + 1}
                </button>
              ))}
            </div>

            {/* Next/Submit Button */}
            <button
              onClick={handleNext}
              disabled={isSubmitting}
              className="inline-flex items-center gap-2 px-8 py-3 bg-primary-600 text-white font-semibold rounded-xl hover:bg-primary-700 transition-all shadow-lg shadow-primary-200 disabled:opacity-50 disabled:cursor-not-allowed disabled:shadow-none"
            >
              {isSubmitting ? (
                <>
                  <svg className="animate-spin w-5 h-5" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                  </svg>
                  提交中...
                </>
              ) : isLastQuestion ? (
                <>
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                  </svg>
                  提交问卷
                </>
              ) : (
                <>
                  下一题
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                  </svg>
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SurveyPage;
