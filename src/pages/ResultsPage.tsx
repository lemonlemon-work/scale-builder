import React, { useMemo } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useSurveyStore } from '../store/surveyStore';
import { QuestionType, SurveyResult, CategoryScore } from '../types';

const ResultsPage: React.FC = () => {
  const { surveyId } = useParams<{ surveyId: string }>();
  const navigate = useNavigate();

  const { getSurveyById, getResponsesBySurveyId, calculateResult } = useSurveyStore();

  const survey = surveyId ? getSurveyById(surveyId) : undefined;
  const responses = surveyId ? getResponsesBySurveyId(surveyId) : [];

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
              questionStat.textAnswers.push(answer.value);
            }
            break;
        }
      });
    });

    return stats;
  }, [survey, responses]);

  if (!surveyId || !survey) {
    return (
      <div className="results-page py-10">
        <div className="container mx-auto px-4">
          <div className="text-center py-20">
            <h2 className="text-2xl font-semibold mb-2">问卷不存在</h2>
            <button
              onClick={() => navigate('/surveys')}
              className="mt-4 px-6 py-2.5 bg-blue-600 text-white font-medium rounded-lg hover:bg-blue-700 transition-colors"
            >
              返回问卷列表
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="results-page py-10">
      <div className="container mx-auto px-4">
        <div className="flex items-center justify-between mb-8">
          <div>
            <button
              onClick={() => navigate('/surveys')}
              className="text-sm text-blue-600 hover:text-blue-700 mb-2 inline-flex items-center gap-1"
            >
              ← 返回问卷列表
            </button>
            <h1 className="text-3xl font-bold">{survey.title}</h1>
            <p className="text-gray-600 mt-1">结果统计与分析</p>
          </div>
        </div>

        {responses.length === 0 ? (
          <div className="card text-center py-12">
            <div className="text-6xl mb-4">📊</div>
            <h2 className="text-xl font-semibold mb-2">暂无数据</h2>
            <p className="text-gray-600">
              此问卷还没有收集到任何回答
            </p>
            <button
              onClick={() => navigate(`/survey/${surveyId}`)}
              className="mt-6 px-6 py-2.5 bg-blue-600 text-white font-medium rounded-lg hover:bg-blue-700 transition-colors"
            >
              填写问卷
            </button>
          </div>
        ) : (
          <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <div className="card">
                <p className="text-sm text-gray-500 mb-1">回答数量</p>
                <p className="text-3xl font-bold text-gray-900">{stats?.responseCount || 0}</p>
              </div>
              <div className="card">
                <p className="text-sm text-gray-500 mb-1">平均总分</p>
                <p className="text-3xl font-bold text-blue-600">
                  {stats?.avgTotalScore.toFixed(1) || '0'}
                </p>
              </div>
              <div className="card">
                <p className="text-sm text-gray-500 mb-1">最低分</p>
                <p className="text-3xl font-bold text-red-500">
                  {stats?.minTotalScore || 0}
                </p>
              </div>
              <div className="card">
                <p className="text-sm text-gray-500 mb-1">最高分</p>
                <p className="text-3xl font-bold text-green-500">
                  {stats?.maxTotalScore || 0}
                </p>
              </div>
            </div>

            {stats?.categoryAverages && stats.categoryAverages.length > 0 && (
              <div className="card">
                <h2 className="text-xl font-semibold mb-4">分类得分统计</h2>
                <div className="space-y-4">
                  {stats.categoryAverages.map((cs) => (
                    <div key={cs.category} className="p-4 bg-gray-50 rounded-lg">
                      <div className="flex items-center justify-between mb-2">
                        <span className="font-medium">{cs.category}</span>
                        <span className="text-sm text-gray-600">
                          平均 {cs.percentage.toFixed(1)}%
                        </span>
                      </div>
                      <div className="w-full bg-gray-200 rounded-full h-3">
                        <div
                          className="bg-blue-600 h-3 rounded-full transition-all duration-500"
                          style={{ width: `${cs.percentage}%` }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {questionStats && (
              <div className="card">
                <h2 className="text-xl font-semibold mb-6">题目统计详情</h2>
                <div className="space-y-8">
                  {survey.questions.map((question, index) => {
                    const qs = questionStats[question.id];
                    if (!qs) return null;

                    const hasOptionsStats = Object.values(qs.options).some(
                      (o) => o.count > 0
                    );
                    const hasNumericStats = qs.numericValues.length > 0;
                    const hasTextStats = qs.textAnswers.length > 0;

                    return (
                      <div
                        key={question.id}
                        className="pb-8 border-b border-gray-100 last:border-0 last:pb-0"
                      >
                        <h3 className="font-medium mb-4">
                          <span className="inline-block w-6 h-6 bg-blue-100 text-blue-600 rounded-full text-sm text-center leading-6 mr-2">
                            {index + 1}
                          </span>
                          {question.title}
                        </h3>

                        {hasOptionsStats && (
                          <div className="space-y-3">
                            {Object.entries(qs.options).map(([value, data]) => {
                              const percentage =
                                responses.length > 0
                                  ? (data.count / responses.length) * 100
                                  : 0;
                              return (
                                <div key={value}>
                                  <div className="flex items-center justify-between mb-1">
                                    <span className="text-sm">{data.label}</span>
                                    <span className="text-sm text-gray-500">
                                      {data.count} 人 ({percentage.toFixed(1)}%)
                                    </span>
                                  </div>
                                  <div className="w-full bg-gray-100 rounded-full h-2">
                                    <div
                                      className="bg-blue-500 h-2 rounded-full transition-all duration-500"
                                      style={{ width: `${percentage}%` }}
                                    />
                                  </div>
                                </div>
                              );
                            })}
                          </div>
                        )}

                        {hasNumericStats && (
                          <div className="mt-4 p-4 bg-gray-50 rounded-lg">
                            <h4 className="text-sm font-medium text-gray-700 mb-2">
                              数值统计
                            </h4>
                            <div className="grid grid-cols-3 gap-4 text-center">
                              <div>
                                <p className="text-xs text-gray-500">平均值</p>
                                <p className="text-lg font-semibold">
                                  {(
                                    qs.numericValues.reduce((a, b) => a + b, 0) /
                                    qs.numericValues.length
                                  ).toFixed(1)}
                                </p>
                              </div>
                              <div>
                                <p className="text-xs text-gray-500">最小值</p>
                                <p className="text-lg font-semibold">
                                  {Math.min(...qs.numericValues)}
                                </p>
                              </div>
                              <div>
                                <p className="text-xs text-gray-500">最大值</p>
                                <p className="text-lg font-semibold">
                                  {Math.max(...qs.numericValues)}
                                </p>
                              </div>
                            </div>
                          </div>
                        )}

                        {hasTextStats && (
                          <div className="mt-4">
                            <h4 className="text-sm font-medium text-gray-700 mb-3">
                              文本回答 ({qs.textAnswers.length} 条)
                            </h4>
                            <div className="space-y-2 max-h-48 overflow-y-auto">
                              {qs.textAnswers.slice(0, 10).map((answer, i) => (
                                <div
                                  key={i}
                                  className="p-3 bg-gray-50 rounded text-sm"
                                >
                                  {answer}
                                </div>
                              ))}
                              {qs.textAnswers.length > 10 && (
                                <p className="text-sm text-gray-500 text-center">
                                  还有 {qs.textAnswers.length - 10} 条回答...
                                </p>
                              )}
                            </div>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            <div className="card">
              <h2 className="text-xl font-semibold mb-4">单份回答详情</h2>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-gray-200">
                      <th className="text-left py-3 px-4 font-medium text-gray-600">
                        序号
                      </th>
                      <th className="text-left py-3 px-4 font-medium text-gray-600">
                        提交时间
                      </th>
                      <th className="text-left py-3 px-4 font-medium text-gray-600">
                        总分
                      </th>
                      <th className="text-left py-3 px-4 font-medium text-gray-600">
                        分类得分
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {results.map((result, index) => (
                      <tr
                        key={result.responseId}
                        className="border-b border-gray-100 hover:bg-gray-50"
                      >
                        <td className="py-3 px-4">{index + 1}</td>
                        <td className="py-3 px-4">
                          {new Date(result.submittedAt).toLocaleString('zh-CN')}
                        </td>
                        <td className="py-3 px-4 font-medium text-blue-600">
                          {result.totalScore}
                        </td>
                        <td className="py-3 px-4">
                          <div className="flex flex-wrap gap-2">
                            {result.categoryScores.map((cs) => (
                              <span
                                key={cs.category}
                                className="inline-block px-2 py-1 bg-gray-100 text-gray-600 text-xs rounded"
                              >
                                {cs.category}: {cs.score} ({cs.percentage.toFixed(0)}%)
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
