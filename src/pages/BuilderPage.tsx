import React, { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { v4 as uuidv4 } from 'uuid';
import { useSurveyStore } from '../store/surveyStore';
import { Survey, Question, QuestionType, Option } from '../types';

const questionTypeLabels: Record<QuestionType, string> = {
  [QuestionType.SINGLE_CHOICE]: '单选题',
  [QuestionType.MULTIPLE_CHOICE]: '多选题',
  [QuestionType.LIKERT_SCALE]: '李克特量表',
  [QuestionType.TEXT_INPUT]: '文本输入',
  [QuestionType.SLIDER]: '滑块题',
  [QuestionType.RANKING]: '排序题',
};

const BuilderPage: React.FC = () => {
  const { surveyId } = useParams<{ surveyId: string }>();
  const navigate = useNavigate();
  
  const {
    surveys,
    createSurvey,
    updateSurvey,
    addQuestion,
    updateQuestion,
    deleteQuestion,
    getSurveyById,
  } = useSurveyStore();

  const [survey, setSurvey] = useState<Survey | null>(null);
  const [selectedQuestionId, setSelectedQuestionId] = useState<string | null>(null);
  const [isCreating, setIsCreating] = useState(false);
  const [showSaveSuccess, setShowSaveSuccess] = useState(false);

  useEffect(() => {
    if (surveyId) {
      const existingSurvey = getSurveyById(surveyId);
      if (existingSurvey) {
        setSurvey({ ...existingSurvey });
      } else {
        navigate('/builder');
      }
    } else {
      setIsCreating(true);
      setSurvey({
        id: uuidv4(),
        title: '新问卷',
        description: '',
        createdAt: new Date(),
        updatedAt: new Date(),
        questions: [],
      });
    }
  }, [surveyId, getSurveyById, navigate]);

  const handleSave = useCallback(() => {
    if (!survey) return;

    if (isCreating) {
      const newSurvey = createSurvey(survey.title, survey.description);
      survey.questions.forEach((q) => {
        addQuestion(newSurvey.id, q.type, q.title);
        const storedSurvey = surveys.find((s) => s.id === newSurvey.id);
        if (storedSurvey) {
          const lastQuestion = storedSurvey.questions[storedSurvey.questions.length - 1];
          updateQuestion(newSurvey.id, lastQuestion.id, {
            options: q.options,
            required: q.required,
            description: q.description,
            placeholder: q.placeholder,
            minValue: q.minValue,
            maxValue: q.maxValue,
            step: q.step,
            category: q.category,
          });
        }
      });
      navigate('/surveys');
    } else {
      updateSurvey(survey.id, {
        title: survey.title,
        description: survey.description,
      });
      setShowSaveSuccess(true);
      setTimeout(() => setShowSaveSuccess(false), 2000);
    }
  }, [survey, isCreating, createSurvey, addQuestion, surveys, updateQuestion, updateSurvey, navigate]);

  const handleUpdateSurveyInfo = (field: 'title' | 'description', value: string) => {
    if (!survey) return;
    setSurvey({ ...survey, [field]: value });
  };

  const handleAddQuestion = (type: QuestionType) => {
    if (!survey) return;

    let defaultOptions: Option[] = [];
    let minValue = 0;
    let maxValue = 100;
    let step = 1;

    switch (type) {
      case QuestionType.LIKERT_SCALE:
        defaultOptions = [
          { id: uuidv4(), label: '非常不同意', value: 1, weight: 1 },
          { id: uuidv4(), label: '不同意', value: 2, weight: 2 },
          { id: uuidv4(), label: '中立', value: 3, weight: 3 },
          { id: uuidv4(), label: '同意', value: 4, weight: 4 },
          { id: uuidv4(), label: '非常同意', value: 5, weight: 5 },
        ];
        break;

      case QuestionType.SINGLE_CHOICE:
      case QuestionType.MULTIPLE_CHOICE:
      case QuestionType.RANKING:
        defaultOptions = [
          { id: uuidv4(), label: '选项 1', value: 1, weight: 1 },
          { id: uuidv4(), label: '选项 2', value: 2, weight: 2 },
          { id: uuidv4(), label: '选项 3', value: 3, weight: 3 },
        ];
        break;

      case QuestionType.SLIDER:
        minValue = 0;
        maxValue = 100;
        step = 1;
        defaultOptions = [
          { id: uuidv4(), label: '低', value: 0, weight: 0 },
          { id: uuidv4(), label: '高', value: 100, weight: 100 },
        ];
        break;

      default:
        break;
    }

    const newQuestion: Question = {
      id: uuidv4(),
      type,
      title: `新${questionTypeLabels[type]}`,
      options: defaultOptions,
      required: true,
      minValue,
      maxValue,
      step,
    };

    setSurvey({
      ...survey,
      questions: [...survey.questions, newQuestion],
    });
    setSelectedQuestionId(newQuestion.id);
  };

  const handleUpdateQuestion = (questionId: string, updates: Partial<Question>) => {
    if (!survey) return;
    setSurvey({
      ...survey,
      questions: survey.questions.map((q) =>
        q.id === questionId ? { ...q, ...updates } : q
      ),
    });
  };

  const handleDeleteQuestion = (questionId: string) => {
    if (!survey) return;
    if (survey.questions.length === 1) {
      alert('问卷至少需要保留一个题目');
      return;
    }
    setSurvey({
      ...survey,
      questions: survey.questions.filter((q) => q.id !== questionId),
    });
    if (selectedQuestionId === questionId) {
      setSelectedQuestionId(null);
    }
  };

  const handleAddOption = (questionId: string) => {
    if (!survey) return;
    const question = survey.questions.find((q) => q.id === questionId);
    if (!question) return;

    const maxValue = question.options.length > 0
      ? Math.max(...question.options.map((o) => o.value))
      : 0;

    const newOption: Option = {
      id: uuidv4(),
      label: `选项 ${question.options.length + 1}`,
      value: maxValue + 1,
      weight: maxValue + 1,
    };

    handleUpdateQuestion(questionId, {
      options: [...question.options, newOption],
    });
  };

  const handleUpdateOption = (
    questionId: string,
    optionId: string,
    updates: Partial<Option>
  ) => {
    if (!survey) return;
    const question = survey.questions.find((q) => q.id === questionId);
    if (!question) return;

    handleUpdateQuestion(questionId, {
      options: question.options.map((o) =>
        o.id === optionId ? { ...o, ...updates } : o
      ),
    });
  };

  const handleDeleteOption = (questionId: string, optionId: string) => {
    if (!survey) return;
    const question = survey.questions.find((q) => q.id === questionId);
    if (!question) return;

    if (question.options.length <= 2) {
      alert('至少需要保留2个选项');
      return;
    }

    handleUpdateQuestion(questionId, {
      options: question.options.filter((o) => o.id !== optionId),
    });
  };

  const selectedQuestion = survey?.questions.find((q) => q.id === selectedQuestionId);

  if (!survey) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-secondary-500">加载中...</div>
      </div>
    );
  }

  return (
    <div className="builder-page py-6 sm:py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Page Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
          <div>
            <h1 className="text-xl sm:text-2xl font-bold text-secondary-900">
              {isCreating ? '创建新问卷' : '编辑问卷'}
            </h1>
            <p className="text-secondary-500 text-sm mt-0.5">
              添加题目、配置选项，构建您的专属量表
            </p>
          </div>
          <div className="flex items-center gap-3">
            <button
              onClick={() => navigate('/surveys')}
              className="px-4 py-2 text-secondary-600 font-medium text-sm rounded-lg hover:bg-secondary-50 transition-colors"
            >
              取消
            </button>
            <button
              onClick={handleSave}
              className="relative inline-flex items-center gap-2 px-5 py-2 bg-primary-600 text-white font-medium text-sm rounded-lg hover:bg-primary-700 transition-colors shadow-sm"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
              </svg>
              保存问卷
              {showSaveSuccess && (
                <span className="absolute -top-1 -right-1 w-3 h-3 bg-success-500 rounded-full animate-ping" />
              )}
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Main Content - Left & Center */}
          <div className="lg:col-span-2 space-y-6">
            {/* Survey Info Card */}
            <div className="bg-white rounded-xl border border-secondary-200 p-6">
              <h2 className="text-base font-semibold text-secondary-900 mb-4 flex items-center gap-2">
                <svg className="w-5 h-5 text-primary-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                问卷信息
              </h2>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-secondary-700 mb-1.5">
                    问卷标题
                  </label>
                  <input
                    type="text"
                    value={survey.title}
                    onChange={(e) => handleUpdateSurveyInfo('title', e.target.value)}
                    className="w-full px-4 py-2.5 rounded-lg border border-secondary-200 text-secondary-900 placeholder:text-secondary-400 focus:border-primary-500 focus:ring-4 focus:ring-primary-50 focus:outline-none transition-all"
                    placeholder="请输入问卷标题"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-secondary-700 mb-1.5">
                    问卷描述
                  </label>
                  <textarea
                    value={survey.description}
                    onChange={(e) => handleUpdateSurveyInfo('description', e.target.value)}
                    className="w-full px-4 py-2.5 rounded-lg border border-secondary-200 text-secondary-900 placeholder:text-secondary-400 focus:border-primary-500 focus:ring-4 focus:ring-primary-50 focus:outline-none transition-all resize-none"
                    placeholder="请输入问卷描述，介绍问卷目的和注意事项"
                    rows={3}
                  />
                </div>
              </div>
            </div>

            {/* Questions List Card */}
            <div className="bg-white rounded-xl border border-secondary-200 p-6">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-base font-semibold text-secondary-900 flex items-center gap-2">
                  <svg className="w-5 h-5 text-primary-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 10h16M4 14h16M4 18h16" />
                  </svg>
                  题目列表
                </h2>
                <span className="text-sm text-secondary-500 bg-secondary-50 px-2.5 py-1 rounded-full">
                  共 {survey.questions.length} 个题目
                </span>
              </div>

              {survey.questions.length === 0 ? (
                /* Empty Questions State */
                <div className="text-center py-12">
                  <div className="w-16 h-16 mx-auto mb-4 bg-secondary-50 rounded-2xl flex items-center justify-center">
                    <svg className="w-8 h-8 text-secondary-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
                    </svg>
                  </div>
                  <p className="text-secondary-500">
                    还没有题目，从右侧添加题目类型开始吧
                  </p>
                </div>
              ) : (
                /* Questions List */
                <div className="space-y-3">
                  {survey.questions.map((question, index) => (
                    <div
                      key={question.id}
                      onClick={() => setSelectedQuestionId(question.id)}
                      className={`p-4 border-2 rounded-xl cursor-pointer transition-all duration-200 ${
                        selectedQuestionId === question.id
                          ? 'border-primary-500 bg-primary-50 ring-4 ring-primary-100'
                          : 'border-secondary-200 hover:border-primary-300 hover:bg-primary-50/30'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-4">
                        <div className="flex items-start gap-3 min-w-0">
                          {/* Question Number Badge */}
                          <span className={`flex-shrink-0 w-7 h-7 rounded-full flex items-center justify-center text-sm font-semibold ${
                            selectedQuestionId === question.id
                              ? 'bg-primary-500 text-white'
                              : 'bg-primary-100 text-primary-600'
                          }`}>
                            {index + 1}
                          </span>
                          
                          {/* Question Content */}
                          <div className="min-w-0 flex-1">
                            <div className="flex items-center gap-2 mb-1 flex-wrap">
                              <span className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-medium ${
                                selectedQuestionId === question.id
                                  ? 'bg-primary-200 text-primary-700'
                                  : 'bg-secondary-100 text-secondary-600'
                              }`}>
                                {questionTypeLabels[question.type]}
                              </span>
                              {question.required && (
                                <span className="text-danger-500 text-xs font-medium">
                                  必填
                                </span>
                              )}
                            </div>
                            <p className={`text-sm truncate ${
                              selectedQuestionId === question.id
                                ? 'text-secondary-900 font-medium'
                                : 'text-secondary-700'
                            }`}>
                              {question.title}
                            </p>
                            {question.options.length > 0 && (
                              <p className="text-xs text-secondary-400 mt-0.5">
                                {question.options.length} 个选项
                                {question.category && ` · ${question.category}`}
                              </p>
                            )}
                          </div>
                        </div>

                        {/* Delete Button */}
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            handleDeleteQuestion(question.id);
                          }}
                          className="flex-shrink-0 p-2 rounded-lg text-secondary-400 hover:text-danger-500 hover:bg-danger-50 transition-colors"
                          title="删除题目"
                        >
                          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                          </svg>
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Sidebar - Right */}
          <div className="space-y-6">
            {/* Add Question Card */}
            <div className="bg-white rounded-xl border border-secondary-200 p-6">
              <h2 className="text-base font-semibold text-secondary-900 mb-4 flex items-center gap-2">
                <svg className="w-5 h-5 text-primary-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
                </svg>
                添加题目
              </h2>
              <div className="grid grid-cols-2 gap-2.5">
                {Object.entries(questionTypeLabels).map(([type, label]) => (
                  <button
                    key={type}
                    onClick={() => handleAddQuestion(type as QuestionType)}
                    className="p-3 text-sm font-medium text-secondary-700 border border-secondary-200 rounded-lg hover:border-primary-400 hover:bg-primary-50 hover:text-primary-700 transition-all"
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>

            {/* Edit Question Card */}
            {selectedQuestion && (
              <div className="bg-white rounded-xl border border-secondary-200 p-6">
                <h2 className="text-base font-semibold text-secondary-900 mb-4 flex items-center gap-2">
                  <svg className="w-5 h-5 text-primary-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" />
                  </svg>
                  编辑题目
                </h2>
                <div className="space-y-4">
                  {/* Question Type (Read-only) */}
                  <div>
                    <label className="block text-sm font-medium text-secondary-700 mb-1.5">
                      题目类型
                    </label>
                    <div className="px-3 py-2 bg-secondary-50 rounded-lg text-sm text-secondary-600">
                      {questionTypeLabels[selectedQuestion.type]}
                    </div>
                  </div>

                  {/* Question Title */}
                  <div>
                    <label className="block text-sm font-medium text-secondary-700 mb-1.5">
                      题目标题
                    </label>
                    <input
                      type="text"
                      value={selectedQuestion.title}
                      onChange={(e) =>
                        handleUpdateQuestion(selectedQuestion.id, { title: e.target.value })
                      }
                      className="w-full px-3 py-2 rounded-lg border border-secondary-200 text-sm text-secondary-900 placeholder:text-secondary-400 focus:border-primary-500 focus:ring-4 focus:ring-primary-50 focus:outline-none transition-all"
                      placeholder="请输入题目标题"
                    />
                  </div>

                  {/* Question Description */}
                  <div>
                    <label className="block text-sm font-medium text-secondary-700 mb-1.5">
                      题目描述
                    </label>
                    <input
                      type="text"
                      value={selectedQuestion.description || ''}
                      onChange={(e) =>
                        handleUpdateQuestion(selectedQuestion.id, { description: e.target.value })
                      }
                      className="w-full px-3 py-2 rounded-lg border border-secondary-200 text-sm text-secondary-900 placeholder:text-secondary-400 focus:border-primary-500 focus:ring-4 focus:ring-primary-50 focus:outline-none transition-all"
                      placeholder="可选，题目说明"
                    />
                  </div>

                  {/* Category */}
                  <div>
                    <label className="block text-sm font-medium text-secondary-700 mb-1.5">
                      分类标签
                    </label>
                    <input
                      type="text"
                      value={selectedQuestion.category || ''}
                      onChange={(e) =>
                        handleUpdateQuestion(selectedQuestion.id, { category: e.target.value })
                      }
                      className="w-full px-3 py-2 rounded-lg border border-secondary-200 text-sm text-secondary-900 placeholder:text-secondary-400 focus:border-primary-500 focus:ring-4 focus:ring-primary-50 focus:outline-none transition-all"
                      placeholder="如：外向性、神经质等"
                    />
                  </div>

                  {/* Required Toggle */}
                  <label className="flex items-center gap-3 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={selectedQuestion.required}
                      onChange={(e) =>
                        handleUpdateQuestion(selectedQuestion.id, { required: e.target.checked })
                      }
                      className="w-4 h-4 text-primary-600 border-secondary-300 rounded focus:ring-primary-500"
                    />
                    <span className="text-sm text-secondary-700">必填</span>
                  </label>

                  {/* Slider Config */}
                  {selectedQuestion.type === QuestionType.SLIDER && (
                    <div className="space-y-3 p-3 bg-secondary-50 rounded-lg">
                      <h4 className="font-medium text-sm text-secondary-900">滑块配置</h4>
                      <div className="grid grid-cols-3 gap-2">
                        <div>
                          <label className="block text-xs text-secondary-500 mb-1">最小值</label>
                          <input
                            type="number"
                            value={selectedQuestion.minValue || 0}
                            onChange={(e) =>
                              handleUpdateQuestion(selectedQuestion.id, {
                                minValue: Number(e.target.value),
                              })
                            }
                            className="w-full px-2 py-1.5 rounded border border-secondary-200 text-sm"
                          />
                        </div>
                        <div>
                          <label className="block text-xs text-secondary-500 mb-1">最大值</label>
                          <input
                            type="number"
                            value={selectedQuestion.maxValue || 100}
                            onChange={(e) =>
                              handleUpdateQuestion(selectedQuestion.id, {
                                maxValue: Number(e.target.value),
                              })
                            }
                            className="w-full px-2 py-1.5 rounded border border-secondary-200 text-sm"
                          />
                        </div>
                        <div>
                          <label className="block text-xs text-secondary-500 mb-1">步长</label>
                          <input
                            type="number"
                            value={selectedQuestion.step || 1}
                            onChange={(e) =>
                              handleUpdateQuestion(selectedQuestion.id, {
                                step: Number(e.target.value),
                              })
                            }
                            className="w-full px-2 py-1.5 rounded border border-secondary-200 text-sm"
                          />
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Options Config */}
                  {selectedQuestion.type !== QuestionType.TEXT_INPUT && (
                    <div className="space-y-3">
                      <div className="flex items-center justify-between">
                        <h4 className="font-medium text-sm text-secondary-900">选项配置</h4>
                        <button
                          onClick={() => handleAddOption(selectedQuestion.id)}
                          className="inline-flex items-center gap-1 text-sm text-primary-600 hover:text-primary-700"
                        >
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                          </svg>
                          添加选项
                        </button>
                      </div>
                      <div className="space-y-2">
                        {selectedQuestion.options.map((option, optIndex) => (
                          <div
                            key={option.id}
                            className="flex items-center gap-2 p-2 bg-secondary-50 rounded-lg"
                          >
                            <span className="text-xs text-secondary-400 w-5 text-center">
                              {optIndex + 1}
                            </span>
                            <input
                              type="text"
                              value={option.label}
                              onChange={(e) =>
                                handleUpdateOption(
                                  selectedQuestion.id,
                                  option.id,
                                  { label: e.target.value }
                                )
                              }
                              className="flex-1 px-2 py-1.5 bg-transparent border-none text-sm text-secondary-900 placeholder:text-secondary-400 focus:ring-0"
                              placeholder="选项内容"
                            />
                            <input
                              type="number"
                              value={option.weight ?? option.value}
                              onChange={(e) =>
                                handleUpdateOption(selectedQuestion.id, option.id, {
                                  weight: Number(e.target.value),
                                })
                              }
                              className="w-14 px-2 py-1.5 text-center border border-secondary-200 rounded text-sm"
                              placeholder="权重"
                            />
                            <button
                              onClick={() =>
                                handleDeleteOption(selectedQuestion.id, option.id)
                              }
                              className="p-1.5 rounded text-secondary-400 hover:text-danger-500 hover:bg-danger-50 transition-colors"
                              title="删除选项"
                            >
                              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                              </svg>
                            </button>
                          </div>
                        ))}
                      </div>
                      <p className="text-xs text-secondary-400">
                        提示：权重用于计算得分，数值越高等分越高
                      </p>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default BuilderPage;
