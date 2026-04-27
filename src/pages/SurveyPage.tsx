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
        <div className="text-gray-500">加载中...</div>
      </div>
    );
  }

  if (result) {
    return (
      <div className="survey-results-page py-10">
        <div className="container mx-auto px-4">
          <div className="max-w-2xl mx-auto">
            <div className="card text-center mb-8">
              <div className="text-6xl mb-4">✅</div>
              <h1 className="text-3xl font-bold mb-2">提交成功！</h1>
              <p className="text-gray-600">您的回答已保存</p>
            </div>

            <div className="card">
              <h2 className="text-xl font-semibold mb-4">得分概览</h2>
              
              <div className="mb-6 p-6 bg-gradient-to-r from-blue-50 to-indigo-50 rounded-xl">
                <p className="text-sm text-gray-500 mb-2">总得分</p>
                <p className="text-4xl font-bold text-blue-600">{result.totalScore}</p>
              </div>

              {result.categoryScores.length > 0 && (
                <div>
                  <h3 className="font-medium mb-3">分类得分</h3>
                  <div className="space-y-4">
                    {result.categoryScores.map((categoryScore) => (
                      <div key={categoryScore.category} className="p-4 bg-gray-50 rounded-lg">
                        <div className="flex items-center justify-between mb-2">
                          <span className="font-medium">{categoryScore.category}</span>
                          <span className="text-sm text-gray-600">
                            {categoryScore.score} / {categoryScore.maxScore}
                          </span>
                        </div>
                        <div className="w-full bg-gray-200 rounded-full h-3">
                          <div
                            className="bg-blue-600 h-3 rounded-full transition-all duration-500"
                            style={{ width: `${categoryScore.percentage}%` }}
                          />
                        </div>
                        <p className="text-right text-sm text-gray-500 mt-1">
                          {categoryScore.percentage.toFixed(1)}%
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <div className="flex justify-center gap-4 mt-8">
              <button
                onClick={() => navigate('/surveys')}
                className="px-6 py-3 bg-gray-100 text-gray-700 font-medium rounded-lg hover:bg-gray-200 transition-colors"
              >
                返回问卷列表
              </button>
              <button
                onClick={() => navigate('/builder')}
                className="px-6 py-3 bg-blue-600 text-white font-medium rounded-lg hover:bg-blue-700 transition-colors"
              >
                创建新问卷
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="survey-page py-10">
      <div className="container mx-auto px-4">
        <div className="max-w-3xl mx-auto">
          <div className="mb-8">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h1 className="text-2xl font-bold">{survey.title}</h1>
                {survey.description && (
                  <p className="text-gray-600 mt-1">{survey.description}</p>
                )}
              </div>
              <div className="text-sm text-gray-500">
                题目 {currentQuestionIndex + 1} / {totalQuestions}
              </div>
            </div>

            <div className="w-full bg-gray-200 rounded-full h-2">
              <div
                className="bg-blue-600 h-2 rounded-full transition-all duration-300"
                style={{
                  width: `${((currentQuestionIndex + 1) / totalQuestions) * 100}%`,
                }}
              />
            </div>
          </div>

          <div className="card">
            {currentQuestion && (
              <div>
                <QuestionRenderer
                  question={currentQuestion}
                  value={currentAnswer}
                  onChange={handleAnswerChange}
                />

                {errors.has(currentQuestion.id) && (
                  <div className="mt-4 p-3 bg-red-50 border border-red-200 rounded-lg text-red-600 text-sm">
                    此题为必答题，请完成后继续
                  </div>
                )}
              </div>
            )}
          </div>

          <div className="flex items-center justify-between mt-8">
            <button
              onClick={handlePrev}
              disabled={isFirstQuestion}
              className={`px-6 py-3 font-medium rounded-lg transition-colors ${
                isFirstQuestion
                  ? 'bg-gray-100 text-gray-400 cursor-not-allowed'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              上一题
            </button>

            <div className="flex items-center gap-2">
              {survey.questions.map((_, index) => (
                <button
                  key={index}
                  onClick={() => handleJumpToQuestion(index)}
                  className={`w-8 h-8 rounded-full text-sm font-medium transition-all ${
                    index === currentQuestionIndex
                      ? 'bg-blue-600 text-white'
                      : answers.has(survey.questions[index].id)
                      ? 'bg-blue-100 text-blue-600 hover:bg-blue-200'
                      : 'bg-gray-100 text-gray-500 hover:bg-gray-200'
                  }`}
                >
                  {index + 1}
                </button>
              ))}
            </div>

            <button
              onClick={handleNext}
              disabled={isSubmitting}
              className="px-8 py-3 bg-blue-600 text-white font-medium rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isSubmitting
                ? '提交中...'
                : isLastQuestion
                ? '提交问卷'
                : '下一题'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SurveyPage;
