import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useSurveyStore } from '../store/surveyStore';

const SurveysPage: React.FC = () => {
  const navigate = useNavigate();
  const { surveys, deleteSurvey, getResponsesBySurveyId } = useSurveyStore();

  const handleEditSurvey = (id: string) => {
    navigate(`/builder/${id}`);
  };

  const handleTakeSurvey = (id: string) => {
    navigate(`/survey/${id}`);
  };

  const handleDeleteSurvey = (id: string) => {
    if (confirm('确定要删除这个问卷吗？此操作不可撤销。')) {
      deleteSurvey(id);
    }
  };

  const handleViewResults = (id: string) => {
    navigate(`/results/${id}`);
  };

  return (
    <div className="surveys-page py-10">
      <div className="container mx-auto px-4">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold">我的问卷</h1>
            <p className="text-gray-600 mt-1">
              管理和查看您创建的所有问卷
            </p>
          </div>
          <button
            onClick={() => navigate('/builder')}
            className="px-6 py-3 bg-blue-600 text-white font-medium rounded-lg hover:bg-blue-700 transition-colors"
          >
            + 创建新问卷
          </button>
        </div>

        {surveys.length === 0 ? (
          <div className="text-center py-20">
            <div className="text-6xl mb-4">📋</div>
            <h2 className="text-2xl font-semibold mb-2">还没有问卷</h2>
            <p className="text-gray-600 mb-6">
              创建您的第一份问卷，开始收集数据
            </p>
            <button
              onClick={() => navigate('/builder')}
              className="px-8 py-3 bg-blue-600 text-white font-medium rounded-lg hover:bg-blue-700 transition-colors"
            >
              创建问卷
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {surveys.map((survey) => {
              const responses = getResponsesBySurveyId(survey.id);
              return (
                <div
                  key={survey.id}
                  className="survey-card bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden hover:shadow-md transition-shadow"
                >
                  <div className="p-6">
                    <div className="flex items-start justify-between mb-4">
                      <div>
                        <h3 className="text-lg font-semibold line-clamp-1">
                          {survey.title}
                        </h3>
                        <p className="text-gray-600 text-sm line-clamp-2 mt-1">
                          {survey.description}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-4 text-sm text-gray-500 mb-6">
                      <span className="flex items-center gap-1">
                        <span>📝</span>
                        {survey.questions.length} 个题目
                      </span>
                      <span className="flex items-center gap-1">
                        <span>📊</span>
                        {responses.length} 份回答
                      </span>
                    </div>

                    <div className="flex items-center gap-3">
                      <button
                        onClick={() => handleTakeSurvey(survey.id)}
                        className="flex-1 px-4 py-2 bg-blue-50 text-blue-600 font-medium rounded-lg hover:bg-blue-100 transition-colors text-sm"
                      >
                        填写问卷
                      </button>
                      <button
                        onClick={() => handleEditSurvey(survey.id)}
                        className="flex-1 px-4 py-2 bg-gray-50 text-gray-700 font-medium rounded-lg hover:bg-gray-100 transition-colors text-sm"
                      >
                        编辑
                      </button>
                    </div>

                    <div className="flex items-center gap-3 mt-3">
                      {responses.length > 0 && (
                        <button
                          onClick={() => handleViewResults(survey.id)}
                          className="flex-1 px-4 py-2 bg-green-50 text-green-600 font-medium rounded-lg hover:bg-green-100 transition-colors text-sm"
                        >
                          查看结果
                        </button>
                      )}
                      <button
                        onClick={() => handleDeleteSurvey(survey.id)}
                        className={`${
                          responses.length > 0 ? 'flex-none' : 'flex-1'
                        } px-4 py-2 bg-red-50 text-red-600 font-medium rounded-lg hover:bg-red-100 transition-colors text-sm`}
                      >
                        删除
                      </button>
                    </div>
                  </div>

                  <div className="px-6 py-3 bg-gray-50 text-xs text-gray-500">
                    更新于{' '}
                    {new Date(survey.updatedAt).toLocaleDateString('zh-CN')}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};

export default SurveysPage;
