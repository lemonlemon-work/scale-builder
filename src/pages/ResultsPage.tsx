import React, { useMemo, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useSurveyStore } from '../store/surveyStore';
import { QuestionType, SurveyResult, CategoryScore } from '../types';

const calculatePercentile = (sortedValues: number[], percentile: number): number => {
  if (sortedValues.length === 0) return 0;
  if (sortedValues.length === 1) return sortedValues[0];
  
  const index = (sortedValues.length - 1) * (percentile / 100);
  const lowerIndex = Math.floor(index);
  const upperIndex = Math.ceil(index);
  const weight = index - lowerIndex;
  
  if (lowerIndex === upperIndex) {
    return sortedValues[lowerIndex];
  }
  
  return sortedValues[lowerIndex] * (1 - weight) + sortedValues[upperIndex] * weight;
};

const calculateFrequencyDistribution = (
  values: number[],
  min: number,
  max: number,
  bins: number = 5
): { range: string; count: number; percentage: number }[] => {
  if (values.length === 0) return [];
  
  const result: { range: string; count: number; percentage: number }[] = [];
  const binSize = (max - min) / bins;
  
  for (let i = 0; i < bins; i++) {
    const binMin = min + i * binSize;
    const binMax = min + (i + 1) * binSize;
    const isLast = i === bins - 1;
    
    let count = 0;
    if (isLast) {
      count = values.filter(v => v >= binMin && v <= binMax).length;
    } else {
      count = values.filter(v => v >= binMin && v < binMax).length;
    }
    
    result.push({
      range: binMin === binMax 
        ? `${binMin}`
        : isLast 
          ? `${binMin.toFixed(0)} - ${binMax.toFixed(0)}`
          : `${binMin.toFixed(0)} - ${binMax.toFixed(0)}`,
      count,
      percentage: values.length > 0 ? (count / values.length) * 100 : 0,
    });
  }
  
  return result;
};

const extractHighFrequencyWords = (
  texts: string[],
  topN: number = 10
): { word: string; count: number; percentage: number }[] => {
  const wordCount: Map<string, number> = new Map();
  const stopWords = new Set([
    '的', '是', '了', '我', '有', '和', '就', '不', '人', '都',
    '一', '一个', '上', '也', '很', '到', '说', '要', '去', '你',
    '会', '着', '没有', '看', '好', '自己', '这', '那', '他', '她',
    '在', '与', '中', '为', '以', '及', '而', '或', '但', '如',
    'the', 'a', 'an', 'is', 'are', 'was', 'were', 'be', 'been',
    'i', 'my', 'me', 'we', 'our', 'you', 'your', 'he', 'his', 'she',
    'and', 'or', 'but', 'so', 'if', 'then', 'of', 'in', 'on', 'at',
    'to', 'for', 'with', 'by', 'about', 'as', 'this', 'that', 'these',
  ]);
  
  texts.forEach(text => {
    const words = text
      .toLowerCase()
      .split(/[\s,.，。！？、；：""''（）【】\d]+/)
      .filter(w => w.length >= 2 && !stopWords.has(w));
    
    words.forEach(word => {
      wordCount.set(word, (wordCount.get(word) || 0) + 1);
    });
  });
  
  const sortedWords = Array.from(wordCount.entries())
    .sort((a, b) => b[1] - a[1])
    .slice(0, topN);
  
  const totalWords = sortedWords.reduce((sum, [_, count]) => sum + count, 0);
  
  return sortedWords.map(([word, count]) => ({
    word,
    count,
    percentage: totalWords > 0 ? (count / totalWords) * 100 : 0,
  }));
};

const ResultsPage: React.FC = () => {
  const { surveyId } = useParams<{ surveyId: string }>();
  const navigate = useNavigate();

  const { getSurveyById, getResponsesBySurveyId, calculateResult } = useSurveyStore();

  const survey = surveyId ? getSurveyById(surveyId) : undefined;
  const responses = surveyId ? getResponsesBySurveyId(surveyId) : [];
  const [expandedTextQuestions, setExpandedTextQuestions] = useState<Set<string>>(new Set());

  const results: SurveyResult[] = useMemo(() => {
    return responses.map((response) => calculateResult(response));
  }, [responses, calculateResult]);

  const stats = useMemo(() => {
    if (results.length === 0) return null;

    const totalScores = results.map((r) => r.totalScore);
    const avgTotalScore =
      totalScores.reduce((a, b) => a + b, 0) / totalScores.length;
    const minTotalScore = Math.min(...totalScores);
    const maxTotalScore = Math.max(...totalScores);

    const categoryStats = new Map<string, { scores: number[]; percentages: number[] }>();

    results.forEach((result) => {
      result.categoryScores.forEach((cs) => {
        if (!categoryStats.has(cs.category)) {
          categoryStats.set(cs.category, { scores: [], percentages: [] });
        }
        const cat = categoryStats.get(cs.category)!;
        cat.scores.push(cs.score);
        cat.percentages.push(cs.percentage);
      });
    });

    const categoryAverages: CategoryScore[] = [];
    categoryStats.forEach((value, category) => {
      const avgScore =
        value.scores.reduce((a, b) => a + b, 0) / value.scores.length;
      const avgPercentage =
        value.percentages.reduce((a, b) => a + b, 0) / value.percentages.length;
      categoryAverages.push({
        category,
        score: avgScore,
        maxScore: 0,
        percentage: avgPercentage,
      });
    });

    return {
      responseCount: results.length,
      avgTotalScore,
      minTotalScore,
      maxTotalScore,
      totalScores,
      categoryAverages,
    };
  }, [results]);

  const questionStats = useMemo(() => {
    if (!survey || responses.length === 0) return null;

    const stats: Record<
      string,
      {
        type: QuestionType;
        title: string;
        options: Record<string | number, { count: number; label: string }>;
        numericValues: number[];
        textAnswers: string[];
        sortedValues: number[];
        min: number;
        max: number;
        median: number;
        q25: number;
        q75: number;
        mean: number;
        frequencyDistribution: { range: string; count: number; percentage: number }[];
        highFrequencyWords: { word: string; count: number; percentage: number }[];
        answerLengthStats: { short: number; medium: number; long: number };
      }
    > = {};

    survey.questions.forEach((question) => {
      const options: Record<string | number, { count: number; label: string }> = {};
      question.options.forEach((opt) => {
        options[opt.value] = { count: 0, label: opt.label };
      });

      stats[question.id] = {
        type: question.type,
        title: question.title,
        options,
        numericValues: [],
        textAnswers: [],
        sortedValues: [],
        min: 0,
        max: 0,
        median: 0,
        q25: 0,
        q75: 0,
        mean: 0,
        frequencyDistribution: [],
        highFrequencyWords: [],
        answerLengthStats: { short: 0, medium: 0, long: 0 },
      };
    });

    responses.forEach((response) => {
      response.answers.forEach((answer) => {
        const questionStat = stats[answer.questionId];
        if (!questionStat) return;

        switch (questionStat.type) {
          case QuestionType.SINGLE_CHOICE:
          case QuestionType.LIKERT_SCALE:
            if (questionStat.options[answer.value as number]) {
              questionStat.options[answer.value as number].count++;
            }
            if (typeof answer.value === 'number') {
              questionStat.numericValues.push(answer.value);
            }
            break;

          case QuestionType.MULTIPLE_CHOICE:
            {
              const values = Array.isArray(answer.value)
                ? answer.value
                : [answer.value];
              values.forEach((val) => {
                if (questionStat.options[val as number]) {
                  questionStat.options[val as number].count++;
                }
              });
            }
            break;

          case QuestionType.SLIDER:
          case QuestionType.RANKING:
            if (typeof answer.value === 'number') {
              questionStat.numericValues.push(answer.value);
            } else if (Array.isArray(answer.value)) {
              answer.value.forEach((val) => {
                if (typeof val === 'number') {
                  questionStat.numericValues.push(val);
                }
              });
            }
            break;

          case QuestionType.TEXT_INPUT:
            if (typeof answer.value === 'string' && answer.value.trim()) {
              questionStat.textAnswers.push(answer.value.trim());
            }
            break;
        }
      });
    });

    Object.values(stats).forEach((qs) => {
      if (qs.numericValues.length > 0) {
        qs.sortedValues = [...qs.numericValues].sort((a, b) => a - b);
        qs.min = Math.min(...qs.numericValues);
        qs.max = Math.max(...qs.numericValues);
        qs.mean = qs.numericValues.reduce((a, b) => a + b, 0) / qs.numericValues.length;
        qs.median = calculatePercentile(qs.sortedValues, 50);
        qs.q25 = calculatePercentile(qs.sortedValues, 25);
        qs.q75 = calculatePercentile(qs.sortedValues, 75);
        
        const range = qs.max - qs.min;
        const bins = range <= 5 ? Math.ceil(range) : 5;
        qs.frequencyDistribution = calculateFrequencyDistribution(
          qs.numericValues,
          qs.min,
          qs.max,
          Math.max(2, bins)
        );
      }

      if (qs.textAnswers.length > 0) {
        qs.highFrequencyWords = extractHighFrequencyWords(qs.textAnswers, 8);
        
        qs.answerLengthStats = { short: 0, medium: 0, long: 0 };
        qs.textAnswers.forEach(answer => {
          const length = answer.length;
          if (length <= 10) {
            qs.answerLengthStats.short++;
          } else if (length <= 50) {
            qs.answerLengthStats.medium++;
          } else {
            qs.answerLengthStats.long++;
          }
        });
      }
    });

    return stats;
  }, [survey, responses]);

  const toggleTextQuestionExpand = (questionId: string) => {
    setExpandedTextQuestions(prev => {
      const next = new Set(prev);
      if (next.has(questionId)) {
        next.delete(questionId);
      } else {
        next.add(questionId);
      }
      return next;
    });
  };

  if (!surveyId || !survey) {
    return (
      <div className="results-page py-8 sm:py-12 bg-secondary-50 min-h-screen">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="bg-white rounded-2xl shadow-card border border-secondary-200 text-center p-8 sm:p-12">
            <div className="w-20 h-20 mx-auto mb-6 bg-secondary-50 rounded-full flex items-center justify-center">
              <svg className="w-10 h-10 text-secondary-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.172 16.172a4 4 0 015.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
            <h2 className="text-2xl font-bold text-secondary-900 mb-3">
              问卷不存在
            </h2>
            <p className="text-secondary-500 mb-6">
              您访问的问卷可能已被删除或不存在
            </p>
            <button
              onClick={() => navigate('/surveys')}
              className="inline-flex items-center gap-2 px-6 py-3 bg-primary-600 text-white font-medium rounded-xl hover:bg-primary-700 transition-all shadow-lg shadow-primary-200"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
              </svg>
              返回问卷列表
            </button>
          </div>
        </div>
      </div>
    );
  }

  const questionTypeLabel: Record<QuestionType, string> = {
    [QuestionType.SINGLE_CHOICE]: '单选题',
    [QuestionType.MULTIPLE_CHOICE]: '多选题',
    [QuestionType.LIKERT_SCALE]: '李克特量表',
    [QuestionType.TEXT_INPUT]: '文本输入',
    [QuestionType.SLIDER]: '滑块题',
    [QuestionType.RANKING]: '排序题',
  };

  return (
    <div className="results-page py-6 sm:py-10 bg-secondary-50 min-h-screen">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        
        <div className="mb-8">
          <button
            onClick={() => navigate('/surveys')}
            className="inline-flex items-center gap-2 text-secondary-600 hover:text-primary-600 transition-colors mb-4"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
            <span className="font-medium">返回问卷列表</span>
          </button>
          <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
            <div>
              <h1 className="text-2xl sm:text-3xl font-bold text-secondary-900 mb-2">
                {survey.title}
              </h1>
              <p className="text-secondary-500 text-lg">
                结果统计与分析
              </p>
            </div>
            <div className="flex-shrink-0">
              <div className="bg-white px-5 py-3 rounded-xl border border-secondary-200 shadow-sm">
                <span className="text-sm text-secondary-500">收集到</span>
                <span className="ml-2 text-2xl font-bold text-primary-600">
                  {responses.length}
                </span>
                <span className="ml-1 text-sm text-secondary-500">份回答</span>
              </div>
            </div>
          </div>
        </div>

        {responses.length === 0 ? (
          <div className="bg-white rounded-2xl shadow-card border border-secondary-200 text-center p-8 sm:p-16">
            <div className="w-24 h-24 mx-auto mb-6 bg-secondary-50 rounded-full flex items-center justify-center">
              <svg className="w-12 h-12 text-secondary-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
              </svg>
            </div>
            <h2 className="text-2xl font-bold text-secondary-900 mb-3">
              暂无数据
            </h2>
            <p className="text-secondary-500 text-lg mb-8 max-w-md mx-auto">
              此问卷还没有收集到任何回答，您可以先填写一份问卷来测试
            </p>
            <button
              onClick={() => navigate(`/survey/${surveyId}`)}
              className="inline-flex items-center gap-2 px-8 py-3 bg-primary-600 text-white font-semibold rounded-xl hover:bg-primary-700 transition-all shadow-lg shadow-primary-200"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
              </svg>
              填写问卷
            </button>
          </div>
        ) : (
          <div className="space-y-6">
            
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
              <div className="bg-white rounded-2xl shadow-card border border-secondary-200 p-6">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 bg-primary-50 rounded-xl flex items-center justify-center flex-shrink-0">
                    <svg className="w-6 h-6 text-primary-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
                    </svg>
                  </div>
                  <div>
                    <p className="text-sm text-secondary-500 mb-1">回答数量</p>
                    <p className="text-3xl font-bold text-secondary-900">
                      {stats?.responseCount || 0}
                    </p>
                  </div>
                </div>
              </div>

              <div className="bg-white rounded-2xl shadow-card border border-secondary-200 p-6">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 bg-primary-50 rounded-xl flex items-center justify-center flex-shrink-0">
                    <svg className="w-6 h-6 text-primary-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                    </svg>
                  </div>
                  <div>
                    <p className="text-sm text-secondary-500 mb-1">平均总分</p>
                    <p className="text-3xl font-bold text-primary-600">
                      {stats?.avgTotalScore.toFixed(1) || '0'}
                    </p>
                  </div>
                </div>
              </div>

              <div className="bg-white rounded-2xl shadow-card border border-secondary-200 p-6">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 bg-danger-50 rounded-xl flex items-center justify-center flex-shrink-0">
                    <svg className="w-6 h-6 text-danger-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 14l-7 7m0 0l-7-7m7 7V3" />
                    </svg>
                  </div>
                  <div>
                    <p className="text-sm text-secondary-500 mb-1">最低分</p>
                    <p className="text-3xl font-bold text-danger-500">
                      {stats?.minTotalScore || 0}
                    </p>
                  </div>
                </div>
              </div>

              <div className="bg-white rounded-2xl shadow-card border border-secondary-200 p-6">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 bg-success-50 rounded-xl flex items-center justify-center flex-shrink-0">
                    <svg className="w-6 h-6 text-success-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 10l7-7m0 0l7 7m-7-7v18" />
                    </svg>
                  </div>
                  <div>
                    <p className="text-sm text-secondary-500 mb-1">最高分</p>
                    <p className="text-3xl font-bold text-success-500">
                      {stats?.maxTotalScore || 0}
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {stats?.categoryAverages && stats.categoryAverages.length > 0 && (
              <div className="bg-white rounded-2xl shadow-card border border-secondary-200 p-6 sm:p-8">
                <h2 className="text-xl font-bold text-secondary-900 mb-6 flex items-center gap-3">
                  <div className="w-10 h-10 bg-primary-50 rounded-xl flex items-center justify-center">
                    <svg className="w-5 h-5 text-primary-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 3.055A9.001 9.001 0 1020.945 13H11V3.055z" />
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20.488 9H15V3.512A9.025 9.025 0 0120.488 9z" />
                    </svg>
                  </div>
                  分类得分统计
                </h2>
                <div className="space-y-5">
                  {stats.categoryAverages.map((cs, index) => (
                    <div key={cs.category} className="bg-secondary-50 rounded-xl p-5">
                      <div className="flex items-center justify-between mb-3">
                        <div className="flex items-center gap-3">
                          <span className="w-8 h-8 bg-primary-100 text-primary-600 rounded-full flex items-center justify-center text-sm font-bold flex-shrink-0">
                            {index + 1}
                          </span>
                          <span className="font-semibold text-secondary-800 text-lg">
                            {cs.category}
                          </span>
                        </div>
                        <div className="flex items-center gap-3">
                          <span className="text-sm text-secondary-600">
                            平均得分率
                          </span>
                          <span className="text-lg font-bold text-primary-600 bg-white px-3 py-1 rounded-lg">
                            {cs.percentage.toFixed(1)}%
                          </span>
                        </div>
                      </div>
                      <div className="w-full bg-secondary-200 rounded-full h-3.5 overflow-hidden">
                        <div
                          className="bg-gradient-to-r from-primary-500 to-primary-600 h-full rounded-full transition-all duration-700 ease-out"
                          style={{ width: `${Math.min(cs.percentage, 100)}%` }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {questionStats && (
              <div className="space-y-6">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-primary-50 rounded-xl flex items-center justify-center">
                    <svg className="w-5 h-5 text-primary-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-3 7h3m-3 4h3m-6-4h.01M9 16h.01" />
                    </svg>
                  </div>
                  <h2 className="text-xl font-bold text-secondary-900">
                    题目统计详情
                  </h2>
                </div>

                <div className="space-y-6">
                  {survey.questions.map((question, index) => {
                    const qs = questionStats[question.id];
                    if (!qs) return null;

                    const hasOptionsStats = Object.values(qs.options).some(
                      (o) => o.count > 0
                    );
                    const hasNumericStats = qs.numericValues.length > 0;
                    const hasTextStats = qs.textAnswers.length > 0;
                    const isExpanded = expandedTextQuestions.has(question.id);

                    return (
                      <div
                        key={question.id}
                        className="bg-white rounded-2xl shadow-card border border-secondary-200 p-6 sm:p-8"
                      >
                        <div className="flex items-start gap-4 mb-6">
                          <div className="w-10 h-10 bg-primary-100 text-primary-600 rounded-xl flex items-center justify-center text-lg font-bold flex-shrink-0">
                            {index + 1}
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="flex flex-wrap items-center gap-2 mb-2">
                              <span className="inline-flex items-center px-3 py-1 bg-secondary-100 text-secondary-700 rounded-lg text-sm font-medium">
                                {questionTypeLabel[question.type]}
                              </span>
                              {question.required && (
                                <span className="inline-flex items-center px-2 py-1 bg-danger-50 text-danger-600 rounded-lg text-xs font-medium">
                                  必填
                                </span>
                              )}
                            </div>
                            <h3 className="text-lg font-semibold text-secondary-900 leading-relaxed">
                              {question.title}
                            </h3>
                          </div>
                        </div>

                        {hasOptionsStats && (
                          <div className="bg-secondary-50 rounded-xl p-5 sm:p-6">
                            <h4 className="text-sm font-semibold text-secondary-700 mb-4 flex items-center gap-2">
                              <svg className="w-4 h-4 text-primary-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                              </svg>
                              选项分布
                            </h4>
                            <div className="space-y-4">
                              {Object.entries(qs.options).map(([value, data], optIndex) => {
                                const percentage =
                                  responses.length > 0
                                    ? (data.count / responses.length) * 100
                                    : 0;
                                return (
                                  <div key={value}>
                                    <div className="flex items-center justify-between mb-2">
                                      <div className="flex items-center gap-3">
                                        <span className="w-6 h-6 bg-white text-secondary-600 rounded flex items-center justify-center text-xs font-semibold border border-secondary-200">
                                          {optIndex + 1}
                                        </span>
                                        <span className="text-sm font-medium text-secondary-800">
                                          {data.label}
                                        </span>
                                      </div>
                                      <div className="flex items-center gap-2">
                                        <span className="text-sm text-secondary-500">
                                          {data.count} 人
                                        </span>
                                        <span className="text-sm font-bold text-primary-600 bg-primary-50 px-2 py-0.5 rounded">
                                          {percentage.toFixed(1)}%
                                        </span>
                                      </div>
                                    </div>
                                    <div className="w-full bg-secondary-200 rounded-full h-3 overflow-hidden">
                                      <div
                                        className="bg-gradient-to-r from-primary-400 to-primary-600 h-full rounded-full transition-all duration-700 ease-out"
                                        style={{ width: `${percentage}%` }}
                                      />
                                    </div>
                                  </div>
                                );
                              })}
                            </div>
                          </div>
                        )}

                        {hasNumericStats && !hasOptionsStats && qs.frequencyDistribution.length > 0 && (
                          <div className="space-y-6">
                            <div className="grid grid-cols-2 sm:grid-cols-5 gap-4">
                              <div className="bg-secondary-50 rounded-xl p-4 text-center">
                                <p className="text-xs text-secondary-500 uppercase tracking-wide mb-1">最小值</p>
                                <p className="text-xl font-bold text-danger-500">{qs.min.toFixed(1)}</p>
                              </div>
                              <div className="bg-secondary-50 rounded-xl p-4 text-center">
                                <p className="text-xs text-secondary-500 uppercase tracking-wide mb-1">25分位</p>
                                <p className="text-xl font-bold text-secondary-700">{qs.q25.toFixed(1)}</p>
                              </div>
                              <div className="bg-primary-50 rounded-xl p-4 text-center border border-primary-200">
                                <p className="text-xs text-primary-600 uppercase tracking-wide mb-1 font-medium">中位数</p>
                                <p className="text-xl font-bold text-primary-600">{qs.median.toFixed(1)}</p>
                              </div>
                              <div className="bg-secondary-50 rounded-xl p-4 text-center">
                                <p className="text-xs text-secondary-500 uppercase tracking-wide mb-1">75分位</p>
                                <p className="text-xl font-bold text-secondary-700">{qs.q75.toFixed(1)}</p>
                              </div>
                              <div className="bg-secondary-50 rounded-xl p-4 text-center">
                                <p className="text-xs text-secondary-500 uppercase tracking-wide mb-1">最大值</p>
                                <p className="text-xl font-bold text-success-500">{qs.max.toFixed(1)}</p>
                              </div>
                            </div>

                            <div className="bg-secondary-50 rounded-xl p-5 sm:p-6">
                              <h4 className="text-sm font-semibold text-secondary-700 mb-4 flex items-center gap-2">
                                <svg className="w-4 h-4 text-primary-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                                </svg>
                                分布直方图
                              </h4>
                              <div className="flex items-end gap-2 h-48">
                                {qs.frequencyDistribution.map((bin, i) => (
                                  <div key={i} className="flex-1 flex flex-col items-center gap-2">
                                    <div className="text-xs font-medium text-secondary-600 mb-1">
                                      {bin.count}人
                                    </div>
                                    <div className="w-full bg-secondary-200 rounded-t-lg flex items-end justify-center" style={{ height: '160px' }}>
                                      <div
                                        className="w-full bg-gradient-to-t from-primary-600 to-primary-400 rounded-t-lg transition-all duration-500"
                                        style={{ 
                                          height: `${Math.max(5, bin.percentage * 1.6)}px`,
                                        }}
                                      />
                                    </div>
                                    <p className="text-xs text-secondary-500 text-center truncate w-full">
                                      {bin.range}
                                    </p>
                                  </div>
                                ))}
                              </div>
                            </div>
                          </div>
                        )}

                        {hasTextStats && (
                          <div className="space-y-4">
                            <div className="flex items-center justify-between">
                              <h4 className="text-sm font-semibold text-secondary-700 flex items-center gap-2">
                                <svg className="w-4 h-4 text-primary-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z" />
                                </svg>
                                文本回答统计 ({qs.textAnswers.length} 条)
                              </h4>
                              <button
                                onClick={() => toggleTextQuestionExpand(question.id)}
                                className="inline-flex items-center gap-1 text-sm text-primary-600 hover:text-primary-700 transition-colors"
                              >
                                <svg 
                                  className={`w-4 h-4 transition-transform ${isExpanded ? 'rotate-180' : ''}`} 
                                  fill="none" 
                                  stroke="currentColor" 
                                  viewBox="0 0 24 24"
                                >
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                                </svg>
                                {isExpanded ? '收起' : '查看全部'}
                              </button>
                            </div>

                            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                              <div className="bg-secondary-50 rounded-xl p-4">
                                <p className="text-xs text-secondary-500 mb-2">回答长度分布</p>
                                <div className="flex gap-1 h-16 items-end">
                                  <div className="flex-1 flex flex-col items-center gap-1">
                                    <div 
                                      className="w-full bg-primary-400 rounded-t transition-all"
                                      style={{ 
                                        height: `${qs.textAnswers.length > 0 ? (qs.answerLengthStats.short / qs.textAnswers.length) * 100 : 0}%`,
                                        minHeight: '4px',
                                      }}
                                    />
                                    <span className="text-xs text-secondary-500">短</span>
                                  </div>
                                  <div className="flex-1 flex flex-col items-center gap-1">
                                    <div 
                                      className="w-full bg-primary-500 rounded-t transition-all"
                                      style={{ 
                                        height: `${qs.textAnswers.length > 0 ? (qs.answerLengthStats.medium / qs.textAnswers.length) * 100 : 0}%`,
                                        minHeight: '4px',
                                      }}
                                    />
                                    <span className="text-xs text-secondary-500">中</span>
                                  </div>
                                  <div className="flex-1 flex flex-col items-center gap-1">
                                    <div 
                                      className="w-full bg-primary-600 rounded-t transition-all"
                                      style={{ 
                                        height: `${qs.textAnswers.length > 0 ? (qs.answerLengthStats.long / qs.textAnswers.length) * 100 : 0}%`,
                                        minHeight: '4px',
                                      }}
                                    />
                                    <span className="text-xs text-secondary-500">长</span>
                                  </div>
                                </div>
                                <div className="mt-2 flex justify-between text-xs text-secondary-600">
                                  <span>短: {qs.answerLengthStats.short}</span>
                                  <span>中: {qs.answerLengthStats.medium}</span>
                                  <span>长: {qs.answerLengthStats.long}</span>
                                </div>
                              </div>

                              {qs.highFrequencyWords.length > 0 && (
                                <div className="bg-secondary-50 rounded-xl p-4 sm:col-span-2">
                                  <p className="text-xs text-secondary-500 mb-3">高频关键词</p>
                                  <div className="flex flex-wrap gap-2">
                                    {qs.highFrequencyWords.map((item, i) => (
                                      <span
                                        key={item.word}
                                        className={`inline-flex items-center gap-1 px-3 py-1.5 rounded-full text-sm font-medium transition-all ${
                                          i === 0 
                                            ? 'bg-primary-600 text-white' 
                                            : i === 1
                                              ? 'bg-primary-500 text-white'
                                              : i === 2
                                                ? 'bg-primary-400 text-white'
                                                : 'bg-primary-100 text-primary-700'
                                        }`}
                                      >
                                        {item.word}
                                        <span className={`text-xs ${i < 3 ? 'text-primary-100' : 'text-primary-500'}`}>
                                          ×{item.count}
                                        </span>
                                      </span>
                                    ))}
                                  </div>
                                </div>
                              )}
                            </div>

                            {isExpanded && (
                              <div className="bg-secondary-50 rounded-xl p-5 mt-4">
                                <p className="text-xs text-secondary-500 mb-3 font-medium">全部回答</p>
                                <div className="space-y-3 max-h-96 overflow-y-auto pr-2">
                                  {qs.textAnswers.map((answer, i) => (
                                    <div
                                      key={i}
                                      className="bg-white rounded-lg p-4 border border-secondary-100 shadow-sm"
                                    >
                                      <div className="flex items-start gap-3">
                                        <div className="w-7 h-7 bg-primary-50 text-primary-600 rounded-full flex items-center justify-center text-xs font-bold flex-shrink-0 mt-0.5">
                                          {i + 1}
                                        </div>
                                        <p className="text-secondary-800 text-sm leading-relaxed">
                                          {answer}
                                        </p>
                                      </div>
                                    </div>
                                  ))}
                                </div>
                              </div>
                            )}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            <div className="bg-white rounded-2xl shadow-card border border-secondary-200 overflow-hidden">
              <div className="px-6 sm:px-8 py-6 border-b border-secondary-100">
                <h2 className="text-xl font-bold text-secondary-900 flex items-center gap-3">
                  <div className="w-10 h-10 bg-primary-50 rounded-xl flex items-center justify-center">
                    <svg className="w-5 h-5 text-primary-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 17V7m0 10a2 2 0 01-2 2H5a2 2 0 01-2-2V7a2 2 0 012-2h2a2 2 0 012 2m0 10a2 2 0 002 2h2a2 2 0 002-2M9 7a2 2 0 012-2h2a2 2 0 012 2m0 10V7m0 10a2 2 0 002 2h2a2 2 0 002-2V7a2 2 0 00-2-2h-2a2 2 0 00-2 2" />
                    </svg>
                  </div>
                  单份回答详情
                </h2>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="bg-secondary-50 border-b border-secondary-200">
                      <th className="text-left py-4 px-6 font-semibold text-secondary-700 text-sm">
                        序号
                      </th>
                      <th className="text-left py-4 px-6 font-semibold text-secondary-700 text-sm">
                        提交时间
                      </th>
                      <th className="text-left py-4 px-6 font-semibold text-secondary-700 text-sm">
                        总分
                      </th>
                      <th className="text-left py-4 px-6 font-semibold text-secondary-700 text-sm">
                        分类得分
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-secondary-100">
                    {results.map((result, index) => (
                      <tr
                        key={result.responseId}
                        className="hover:bg-secondary-50 transition-colors"
                      >
                        <td className="py-4 px-6">
                          <span className="w-8 h-8 bg-primary-100 text-primary-600 rounded-lg flex items-center justify-center text-sm font-semibold">
                            {index + 1}
                          </span>
                        </td>
                        <td className="py-4 px-6 text-sm text-secondary-700">
                          {new Date(result.submittedAt).toLocaleString('zh-CN', {
                            year: 'numeric',
                            month: '2-digit',
                            day: '2-digit',
                            hour: '2-digit',
                            minute: '2-digit',
                          })}
                        </td>
                        <td className="py-4 px-6">
                          <span className="inline-flex items-center px-3 py-1.5 bg-primary-100 text-primary-700 rounded-lg text-sm font-bold">
                            {result.totalScore}
                          </span>
                        </td>
                        <td className="py-4 px-6">
                          <div className="flex flex-wrap gap-2">
                            {result.categoryScores.map((cs) => (
                              <span
                                key={cs.category}
                                className="inline-flex items-center gap-1 px-2.5 py-1.5 bg-secondary-100 text-secondary-700 rounded-lg text-xs font-medium"
                              >
                                <span className="font-semibold">{cs.category}:</span>
                                <span>{cs.score}</span>
                                <span className="text-secondary-500">({cs.percentage.toFixed(0)}%)</span>
                              </span>
                            ))}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default ResultsPage;
