import React, { useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useSurveyStore } from '../store/surveyStore';
import { storageService } from '../services/storageService';
import ShareSurveyModal from '../components/ShareSurveyModal';
import { Survey } from '../types';

const SurveysPage: React.FC = () => {
  const navigate = useNavigate();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { surveys, deleteSurvey, getResponsesBySurveyId, exportSurvey, exportAll, importData } = useSurveyStore();
  const [storageInfo, setStorageInfo] = useState<ReturnType<typeof storageService.getStorageInfo> | null>(null);
  const [showImportResult, setShowImportResult] = useState<{ success: boolean; surveysImported: number; responsesImported: number } | null>(null);
  const [sharingSurvey, setSharingSurvey] = useState<Survey | null>(null);

  React.useEffect(() => {
    setStorageInfo(storageService.getStorageInfo());
  }, [surveys]);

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

  const handleExportSurvey = (surveyId: string, event: React.MouseEvent) => {
    event.stopPropagation();
    try {
      const { data, filename } = exportSurvey(surveyId);
      downloadFile(data, filename);
    } catch (error) {
      alert('导出失败：' + (error as Error).message);
    }
  };

  const handleExportAll = () => {
    try {
      const { data, filename } = exportAll();
      downloadFile(data, filename);
    } catch (error) {
      alert('导出失败：' + (error as Error).message);
    }
  };

  const downloadFile = (content: string, filename: string) => {
    const blob = new Blob([content], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const handleImportClick = () => {
    fileInputRef.current?.click();
  };

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const content = e.target?.result as string;
        const result = importData(content);
        
        setShowImportResult(result);
        setTimeout(() => setShowImportResult(null), 5000);
        
        if (result.success) {
          setStorageInfo(storageService.getStorageInfo());
        }
      } catch (error) {
        alert('导入失败：' + (error as Error).message);
      }
    };
    reader.readAsText(file);
    event.target.value = '';
  };

  return (
    <div className="surveys-page py-8 sm:py-12 bg-secondary-50 min-h-screen">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8">
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold text-secondary-900">
              我的问卷
            </h1>
            <p className="text-secondary-500 mt-1">
              管理和查看您创建的所有问卷
              {storageInfo && (
                <span className="ml-2 text-xs text-secondary-400">
                  (已存储 {storageInfo.surveyCount} 个问卷，共 {storageInfo.formattedTotalSize})
                </span>
              )}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={handleImportClick}
              className="inline-flex items-center gap-2 px-4 py-2.5 bg-white text-secondary-700 font-medium rounded-lg border border-secondary-200 hover:bg-secondary-50 transition-colors shadow-sm"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" />
              </svg>
              导入数据
            </button>
            <input
              ref={fileInputRef}
              type="file"
              accept=".json"
              onChange={handleFileChange}
              className="hidden"
            />
            
            {surveys.length > 0 && (
              <button
                onClick={handleExportAll}
                className="inline-flex items-center gap-2 px-4 py-2.5 bg-white text-secondary-700 font-medium rounded-lg border border-secondary-200 hover:bg-secondary-50 transition-colors shadow-sm"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                </svg>
                导出全部
              </button>
            )}
            
            <button
              onClick={() => navigate('/builder')}
              className="inline-flex items-center gap-2 px-5 py-2.5 bg-primary-600 text-white font-medium rounded-lg hover:bg-primary-700 transition-colors shadow-sm"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
              </svg>
              创建新问卷
            </button>
          </div>
        </div>

        {showImportResult && (
          <div className={`mb-6 p-4 rounded-lg ${
            showImportResult.success 
              ? 'bg-success-50 border border-success-200' 
              : 'bg-danger-50 border border-danger-200'
          }`}>
            {showImportResult.success ? (
              <div className="flex items-center gap-2">
                <svg className="w-5 h-5 text-success-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                <span className="text-success-700 font-medium">
                  导入成功！新增 {showImportResult.surveysImported} 个问卷，{showImportResult.responsesImported} 条回答
                </span>
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <svg className="w-5 h-5 text-danger-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                <span className="text-danger-700 font-medium">
                  导入失败，请检查文件格式
                </span>
              </div>
            )}
          </div>
        )}

        {surveys.length === 0 ? (
          <div className="text-center py-20 bg-white rounded-2xl shadow-card border border-secondary-200">
            <div className="w-24 h-24 mx-auto mb-6 bg-secondary-100 rounded-2xl flex items-center justify-center">
              <svg className="w-12 h-12 text-secondary-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
            </div>
            <h2 className="text-xl font-semibold text-secondary-900 mb-2">
              还没有问卷
            </h2>
            <p className="text-secondary-500 mb-6 max-w-sm mx-auto">
              创建您的第一份问卷，开始收集数据和分析结果。您可以随时导出数据进行备份。
            </p>
            <div className="flex items-center justify-center gap-3">
              <button
                onClick={handleImportClick}
                className="inline-flex items-center gap-2 px-5 py-3 bg-white text-secondary-700 font-medium rounded-lg border border-secondary-200 hover:bg-secondary-50 transition-colors"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" />
                </svg>
                导入数据
              </button>
              <button
                onClick={() => navigate('/builder')}
                className="inline-flex items-center gap-2 px-6 py-3 bg-primary-600 text-white font-medium rounded-lg hover:bg-primary-700 transition-colors"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                </svg>
                创建问卷
              </button>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {surveys.map((survey) => {
              const responses = getResponsesBySurveyId(survey.id);
              return (
                <div
                  key={survey.id}
                  className="group bg-white rounded-xl border border-secondary-200 overflow-hidden hover:shadow-lg transition-all duration-300"
                >
                  <div className="h-2 bg-gradient-to-r from-primary-400 to-primary-600" />
                  
                  <div className="p-6">
                    <div className="mb-5">
                      <h3 className="text-lg font-semibold text-secondary-900 mb-2 line-clamp-1">
                        {survey.title}
                      </h3>
                      <p className="text-secondary-500 text-sm line-clamp-2 min-h-10">
                        {survey.description || '暂无描述'}
                      </p>
                    </div>

                    <div className="flex items-center gap-4 mb-5 pb-5 border-b border-secondary-100">
                      <div className="flex items-center gap-1.5 text-sm text-secondary-500">
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                        </svg>
                        <span>{survey.questions.length} 个题目</span>
                      </div>
                      <div className="flex items-center gap-1.5 text-sm text-secondary-500">
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
                        </svg>
                        <span>{responses.length} 份回答</span>
                      </div>
                    </div>

                    <div className="space-y-2">
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => handleTakeSurvey(survey.id)}
                          className="flex-1 inline-flex items-center justify-center gap-1.5 px-4 py-2.5 bg-primary-50 text-primary-600 font-medium text-sm rounded-lg hover:bg-primary-100 transition-colors"
                        >
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                          </svg>
                          填写
                        </button>
                        <button
                          onClick={() => handleEditSurvey(survey.id)}
                          className="flex-1 inline-flex items-center justify-center gap-1.5 px-4 py-2.5 bg-secondary-50 text-secondary-600 font-medium text-sm rounded-lg hover:bg-secondary-100 transition-colors"
                        >
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" />
                          </svg>
                          编辑
                        </button>
                      </div>

                      <div className="flex items-center gap-2">
                        {responses.length > 0 ? (
                          <button
                            onClick={() => handleViewResults(survey.id)}
                            className="flex-1 inline-flex items-center justify-center gap-1.5 px-4 py-2.5 bg-success-50 text-success-600 font-medium text-sm rounded-lg hover:bg-success-100 transition-colors"
                          >
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                            </svg>
                            结果
                          </button>
                        ) : (
                          <div className="flex-1" />
                        )}
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            setSharingSurvey(survey);
                          }}
                          className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 bg-primary-50 text-primary-600 font-medium text-sm rounded-lg hover:bg-primary-100 transition-colors"
                          title="分享问卷（生成局域网访问链接）"
                        >
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8.684 13.342C8.886 12.938 9 12.482 9 12c0-.482-.114-.938-.316-1.342m0 2.684a3 3 0 110-2.684m0 2.684l6.632 3.316m-6.632-6l6.632-3.316m0 0a3 3 0 105.367-2.684 3 3 0 00-5.367 2.684zm0 9.316a3 3 0 105.368 2.684 3 3 0 00-5.368-2.684z" />
                          </svg>
                          分享
                        </button>
                        <button
                          onClick={(e) => handleExportSurvey(survey.id, e)}
                          className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 bg-secondary-50 text-secondary-600 font-medium text-sm rounded-lg hover:bg-secondary-100 transition-colors"
                          title="导出此问卷（含回答数据）"
                        >
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                          </svg>
                          导出
                        </button>
                        <button
                          onClick={() => handleDeleteSurvey(survey.id)}
                          className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 bg-danger-50 text-danger-600 font-medium text-sm rounded-lg hover:bg-danger-100 transition-colors"
                        >
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                          </svg>
                          删除
                        </button>
                      </div>
                    </div>
                  </div>

                  <div className="px-6 py-3 bg-secondary-50 border-t border-secondary-100">
                    <p className="text-xs text-secondary-400">
                      更新于 {new Date(survey.updatedAt).toLocaleDateString('zh-CN', {
                        year: 'numeric',
                        month: 'long',
                        day: 'numeric',
                      })}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
      
      {sharingSurvey && (
        <ShareSurveyModal
          survey={sharingSurvey}
          onClose={() => setSharingSurvey(null)}
        />
      )}
    </div>
  );
};

export default SurveysPage;
