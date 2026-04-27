import React, { useState, useEffect } from 'react';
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

  const handleSave = () => {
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
  };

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
        <div className="text-gray-500">加载中...</div>
      </div>
    );
  }

  return (
    <div className="builder-page py-10">
      <div className="container mx-auto px-4">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold">
              {isCreating ? '创建新问卷' : '编辑问卷'}
            </h1>
            <p className="text-gray-600 mt-1">
              添加题目、配置选项，构建您的专属量表
            </p>
          </div>
          <div className="flex items-center gap-3">
            <button
              onClick={() => navigate('/surveys')}
              className="px-5 py-2.5 text-gray-600 font-medium rounded-lg hover:bg-gray-100 transition-colors"
            >
              取消
            </button>
            <button
              onClick={handleSave}
              className="px-6 py-2.5 bg-blue-600 text-white font-medium rounded-lg hover:bg-blue-700 transition-colors relative"
            >
              保存问卷
              {showSaveSuccess && (
                <span className="absolute -top-2 -right-2 w-3 h-3 bg-green-400 rounded-full animate-ping" />
              )}
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-6">
            <div className="card">
              <h2 className="text-lg font-semibold mb-4">问卷信息</h2>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    问卷标题
                  </label>
                  <input
                    type="text"
                    value={survey.title}
                    onChange={(e) => handleUpdateSurveyInfo('title', e.target.value)}
                    className="w-full"
                    placeholder="请输入问卷标题"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    问卷描述
                  </label>
                  <textarea
                    value={survey.description}
                    onChange={(e) => handleUpdateSurveyInfo('description', e.target.value)}
                    className="w-full min-h-24"
                    placeholder="请输入问卷描述，介绍问卷目的和注意事项"
                    rows={3}
                  />
                </div>
              </div>
            </div>

            <div className="card">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-lg font-semibold">题目列表</h2>
                <span className="text-sm text-gray-500">
                  共 {survey.questions.length} 个题目
                </span>
              </div>

              {survey.questions.length === 0 ? (
                <div className="text-center py-12 text-gray-500">
                  <p>还没有题目，从右侧添加题目类型开始吧</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {survey.questions.map((question, index) => (
                    <div
                      key={question.id}
                      onClick={() => setSelectedQuestionId(question.id)}
                      className={`p-4 border-2 rounded-lg cursor-pointer transition-all ${
                        selectedQuestionId === question.id
                          ? 'border-blue-500 bg-blue-50'
                          : 'border-gray-200 hover:border-gray-300'
                      }`}
                    >
                      <div className="flex items-start justify-between">
                        <div className="flex items-start gap-3">
                          <span className="flex-shrink-0 w-7 h-7 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center text-sm font-semibold">
                            {index + 1}
                          </span>
                          <div>
                            <div className="flex items-center gap-2 mb-1">
                              <span className="inline-block px-2 py-0.5 bg-gray-100 text-gray-600 text-xs rounded">
                                {questionTypeLabels[question.type]}
                              </span>
                              {question.required && (
                                <span className="text-red-500 text-xs">必填</span>
                              )}
                            </div>
                            <p className="text-sm">{question.title}</p>
                            {question.options.length > 0 && (
                              <p className="text-xs text-gray-500 mt-1">
                                {question.options.length} 个选项
                              </p>
                            )}
                          </div>
                        </div>
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            handleDeleteQuestion(question.id);
                          }}
                          className="text-gray-400 hover:text-red-500 transition-colors"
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

          <div className="space-y-6">
            <div className="card">
              <h2 className="text-lg font-semibold mb-4">添加题目</h2>
              <div className="grid grid-cols-2 gap-3">
                {Object.entries(questionTypeLabels).map(([type, label]) => (
                  <button
                    key={type}
                    onClick={() => handleAddQuestion(type as QuestionType)}
                    className="p-3 border-2 border-gray-200 rounded-lg hover:border-blue-400 hover:bg-blue-50 transition-all text-sm font-medium"
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>

            {selectedQuestion && (
              <div className="card">
                <h2 className="text-lg font-semibold mb-4">编辑题目</h2>
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      题目类型
                    </label>
                    <div className="px-3 py-2 bg-gray-50 rounded text-sm">
                      {questionTypeLabels[selectedQuestion.type]}
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      题目标题
                    </label>
                    <input
                      type="text"
                      value={selectedQuestion.title}
                      onChange={(e) =>
                        handleUpdateQuestion(selectedQuestion.id, { title: e.target.value })
                      }
                      className="w-full text-sm"
                      placeholder="请输入题目标题"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      题目描述
                    </label>
                    <input
                      type="text"
                      value={selectedQuestion.description || ''}
                      onChange={(e) =>
                        handleUpdateQuestion(selectedQuestion.id, { description: e.target.value })
                      }
                      className="w-full text-sm"
                      placeholder="可选，题目说明"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      分类标签
                    </label>
                    <input
                      type="text"
                      value={selectedQuestion.category || ''}
                      onChange={(e) =>
                        handleUpdateQuestion(selectedQuestion.id, { category: e.target.value })
                      }
                      className="w-full text-sm"
                      placeholder="如：外向性、神经质等"
                    />
                  </div>

                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={selectedQuestion.required}
                      onChange={(e) =>
                        handleUpdateQuestion(selectedQuestion.id, { required: e.target.checked })
                      }
                      className="w-4 h-4"
                    />
                    <span className="text-sm">必填</span>
                  </label>

                  {selectedQuestion.type === QuestionType.SLIDER && (
                    <div className="space-y-3 p-3 bg-gray-50 rounded-lg">
                      <h4 className="font-medium text-sm">滑块配置</h4>
                      <div className="grid grid-cols-3 gap-2">
                        <div>
                          <label className="block text-xs text-gray-500 mb-1">最小值</label>
                          <input
                            type="number"
                            value={selectedQuestion.minValue || 0}
                            onChange={(e) =>
                              handleUpdateQuestion(selectedQuestion.id, {
                                minValue: Number(e.target.value),
                              })
                            }
                            className="w-full text-sm"
                          />
                        </div>
                        <div>
                          <label className="block text-xs text-gray-500 mb-1">最大值</label>
                          <input
                            type="number"
                            value={selectedQuestion.maxValue || 100}
                            onChange={(e) =>
                              handleUpdateQuestion(selectedQuestion.id, {
                                maxValue: Number(e.target.value),
                              })
                            }
                            className="w-full text-sm"
                          />
                        </div>
                        <div>
                          <label className="block text-xs text-gray-500 mb-1">步长</label>
                          <input
                            type="number"
                            value={selectedQuestion.step || 1}
                            onChange={(e) =>
                              handleUpdateQuestion(selectedQuestion.id, {
                                step: Number(e.target.value),
                              })
                            }
                            className="w-full text-sm"
                          />
                        </div>
                      </div>
                    </div>
                  )}

                  {selectedQuestion.type !== QuestionType.TEXT_INPUT && (
                    <div className="space-y-3">
                      <div className="flex items-center justify-between">
                        <h4 className="font-medium text-sm">选项配置</h4>
                        <button
                          onClick={() => handleAddOption(selectedQuestion.id)}
                          className="text-sm text-blue-600 hover:text-blue-700"
                        >
                          + 添加选项
                        </button>
                      </div>
                      <div className="space-y-2">
                        {selectedQuestion.options.map((option, optIndex) => (
                          <div
                            key={option.id}
                            className="flex items-center gap-2 p-2 bg-gray-50 rounded"
                          >
                            <span className="text-xs text-gray-400 w-5">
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
                              className="flex-1 text-sm bg-transparent border-none p-0 focus:ring-0"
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
                              className="w-16 text-sm text-center"
                              placeholder="权重"
                            />
                            <button
                              onClick={() =>
                                handleDeleteOption(selectedQuestion.id, option.id)
                              }
                              className="text-gray-400 hover:text-red-500 p-1"
                            >
                              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                              </svg>
                            </button>
                          </div>
                        ))}
                      </div>
                      <p className="text-xs text-gray-500">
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
