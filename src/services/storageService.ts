import { Survey, SurveyResponse } from '../types';

const STORAGE_KEYS = {
  SURVEYS_INDEX: 'scale-builder-surveys-index',
  survey: (id: string) => `scale-builder-survey-${id}`,
  responses: (surveyId: string) => `scale-builder-responses-${surveyId}`,
};

interface SurveyIndexItem {
  id: string;
  title: string;
  createdAt: string;
  updatedAt: string;
}

const parseJSONWithDates = (jsonString: string): unknown => {
  const parsed = JSON.parse(jsonString);
  
  const reviveDates = (obj: unknown): unknown => {
    if (obj === null || obj === undefined) return obj;
    
    if (Array.isArray(obj)) {
      return obj.map((item) => reviveDates(item));
    }
    
    if (typeof obj === 'object') {
      const newObj: Record<string, unknown> = {};
      
      for (const [key, value] of Object.entries(obj as Record<string, unknown>)) {
        if (
          (key === 'createdAt' || 
           key === 'updatedAt' || 
           key === 'submittedAt' ||
           key === 'answeredAt') && 
          typeof value === 'string'
        ) {
          const date = new Date(value);
          if (!Number.isNaN(date.getTime())) {
            newObj[key] = date;
            continue;
          }
        }
        
        newObj[key] = reviveDates(value);
      }
      
      return newObj;
    }
    
    return obj;
  };
  
  return reviveDates(parsed);
};

export const storageService = {
  getSurveysIndex: (): SurveyIndexItem[] => {
    try {
      const data = localStorage.getItem(STORAGE_KEYS.SURVEYS_INDEX);
      if (data) {
        return JSON.parse(data) as SurveyIndexItem[];
      }
    } catch (e) {
      console.error('[Storage] Failed to get surveys index:', e);
    }
    return [];
  },

  setSurveysIndex: (surveys: Survey[]) => {
    try {
      const index: SurveyIndexItem[] = surveys.map((s) => ({
        id: s.id,
        title: s.title,
        createdAt: s.createdAt.toISOString(),
        updatedAt: s.updatedAt.toISOString(),
      }));
      localStorage.setItem(STORAGE_KEYS.SURVEYS_INDEX, JSON.stringify(index));
      console.log(`[Storage] Saved surveys index (${surveys.length} items)`);
    } catch (e) {
      console.error('[Storage] Failed to set surveys index:', e);
    }
  },

  getSurvey: (id: string): Survey | null => {
    try {
      const data = localStorage.getItem(STORAGE_KEYS.survey(id));
      if (data) {
        return parseJSONWithDates(data) as Survey;
      }
    } catch (e) {
      console.error(`[Storage] Failed to get survey ${id}:`, e);
    }
    return null;
  },

  setSurvey: (survey: Survey) => {
    try {
      localStorage.setItem(STORAGE_KEYS.survey(survey.id), JSON.stringify(survey));
      console.log(`[Storage] Saved survey: ${survey.id} (${survey.title})`);
    } catch (e) {
      console.error(`[Storage] Failed to set survey ${survey.id}:`, e);
    }
  },

  deleteSurvey: (id: string) => {
    try {
      localStorage.removeItem(STORAGE_KEYS.survey(id));
      localStorage.removeItem(STORAGE_KEYS.responses(id));
      console.log(`[Storage] Deleted survey: ${id}`);
    } catch (e) {
      console.error(`[Storage] Failed to delete survey ${id}:`, e);
    }
  },

  getAllSurveys: (): Survey[] => {
    const index = storageService.getSurveysIndex();
    const surveys: Survey[] = [];
    
    for (const item of index) {
      const survey = storageService.getSurvey(item.id);
      if (survey) {
        surveys.push(survey);
      }
    }
    
    return surveys;
  },

  getResponses: (surveyId: string): SurveyResponse[] => {
    try {
      const data = localStorage.getItem(STORAGE_KEYS.responses(surveyId));
      if (data) {
        return parseJSONWithDates(data) as SurveyResponse[];
      }
    } catch (e) {
      console.error(`[Storage] Failed to get responses for ${surveyId}:`, e);
    }
    return [];
  },

  setResponses: (surveyId: string, responses: SurveyResponse[]) => {
    try {
      localStorage.setItem(STORAGE_KEYS.responses(surveyId), JSON.stringify(responses));
      console.log(`[Storage] Saved ${responses.length} responses for survey: ${surveyId}`);
    } catch (e) {
      console.error(`[Storage] Failed to set responses for ${surveyId}:`, e);
    }
  },

  getAllResponses: (): SurveyResponse[] => {
    const index = storageService.getSurveysIndex();
    const allResponses: SurveyResponse[] = [];
    
    for (const item of index) {
      const responses = storageService.getResponses(item.id);
      allResponses.push(...responses);
    }
    
    return allResponses;
  },

  exportSurvey: (surveyId: string): { data: string; filename: string } => {
    const survey = storageService.getSurvey(surveyId);
    const responses = storageService.getResponses(surveyId);
    
    if (!survey) {
      throw new Error('Survey not found');
    }
    
    const exportData = {
      version: 1,
      exportedAt: new Date().toISOString(),
      survey,
      responses,
    };
    
    return {
      data: JSON.stringify(exportData, null, 2),
      filename: `survey-${survey.id.slice(0, 8)}-${new Date().toISOString().slice(0, 10)}.json`,
    };
  },

  exportAll: (): { data: string; filename: string } => {
    const surveys = storageService.getAllSurveys();
    
    const surveysWithResponses = surveys.map((survey) => ({
      survey,
      responses: storageService.getResponses(survey.id),
    }));
    
    const exportData = {
      version: 2,
      exportedAt: new Date().toISOString(),
      surveysWithResponses,
    };
    
    return {
      data: JSON.stringify(exportData, null, 2),
      filename: `scale-builder-backup-${new Date().toISOString().slice(0, 10)}.json`,
    };
  },

  importData: (jsonString: string): { success: boolean; surveysImported: number; responsesImported: number } => {
    try {
      const data = parseJSONWithDates(jsonString) as {
        version: number;
        surveysWithResponses?: Array<{ survey: Survey; responses: SurveyResponse[] }>;
        surveys?: Survey[];
        responses?: SurveyResponse[];
        survey?: Survey;
      };
      
      let surveysImported = 0;
      let responsesImported = 0;
      
      const existingIndex = storageService.getSurveysIndex();
      const existingSurveyIds = new Set(existingIndex.map((s) => s.id));
      
      if (data.surveysWithResponses && Array.isArray(data.surveysWithResponses)) {
        for (const item of data.surveysWithResponses) {
          if (item.survey && !existingSurveyIds.has(item.survey.id)) {
            storageService.setSurvey(item.survey);
            surveysImported++;
            
            if (item.responses && Array.isArray(item.responses)) {
              const existingResponses = storageService.getResponses(item.survey.id);
              const existingIds = new Set(existingResponses.map((r) => r.id));
              
              const newResponses = item.responses.filter((r) => !existingIds.has(r.id));
              if (newResponses.length > 0) {
                storageService.setResponses(item.survey.id, [...existingResponses, ...newResponses]);
                responsesImported += newResponses.length;
              }
            }
          }
        }
      }
      
      if (data.surveys && Array.isArray(data.surveys)) {
        for (const survey of data.surveys) {
          if (!existingSurveyIds.has(survey.id)) {
            storageService.setSurvey(survey);
            surveysImported++;
          }
        }
      }
      
      if (data.survey && !existingSurveyIds.has(data.survey.id)) {
        storageService.setSurvey(data.survey);
        surveysImported++;
        
        if (data.responses && Array.isArray(data.responses)) {
          const existingResponses = storageService.getResponses(data.survey.id);
          const existingIds = new Set(existingResponses.map((r) => r.id));
          
          const newResponses = data.responses.filter((r) => !existingIds.has(r.id));
          if (newResponses.length > 0) {
            storageService.setResponses(data.survey.id, [...existingResponses, ...newResponses]);
            responsesImported += newResponses.length;
          }
        }
      }
      
      if (data.responses && Array.isArray(data.responses) && !data.survey) {
        const surveyResponses: Map<string, SurveyResponse[]> = new Map();
        
        for (const response of data.responses) {
          if (!surveyResponses.has(response.surveyId)) {
            surveyResponses.set(response.surveyId, []);
          }
          surveyResponses.get(response.surveyId)!.push(response);
        }
        
        for (const [surveyId, responses] of surveyResponses.entries()) {
          const existingResponses = storageService.getResponses(surveyId);
          const existingIds = new Set(existingResponses.map((r) => r.id));
          
          const newResponses = responses.filter((r) => !existingIds.has(r.id));
          if (newResponses.length > 0) {
            storageService.setResponses(surveyId, [...existingResponses, ...newResponses]);
            responsesImported += newResponses.length;
          }
        }
      }
      
      if (surveysImported > 0) {
        const allSurveys = storageService.getAllSurveys();
        storageService.setSurveysIndex(allSurveys);
      }
      
      return {
        success: true,
        surveysImported,
        responsesImported,
      };
    } catch (e) {
      console.error('[Storage] Import failed:', e);
      return {
        success: false,
        surveysImported: 0,
        responsesImported: 0,
      };
    }
  },

  clearAll: () => {
    const index = storageService.getSurveysIndex();
    
    for (const item of index) {
      localStorage.removeItem(STORAGE_KEYS.survey(item.id));
      localStorage.removeItem(STORAGE_KEYS.responses(item.id));
    }
    
    localStorage.removeItem(STORAGE_KEYS.SURVEYS_INDEX);
    console.log('[Storage] Cleared all data');
  },

  getStorageInfo: () => {
    const index = storageService.getSurveysIndex();
    let totalSize = 0;
    let surveysSize = 0;
    let responsesSize = 0;
    
    const indexData = localStorage.getItem(STORAGE_KEYS.SURVEYS_INDEX);
    if (indexData) {
      totalSize += indexData.length * 2;
    }
    
    for (const item of index) {
      const surveyData = localStorage.getItem(STORAGE_KEYS.survey(item.id));
      const responsesData = localStorage.getItem(STORAGE_KEYS.responses(item.id));
      
      if (surveyData) {
        const size = surveyData.length * 2;
        surveysSize += size;
        totalSize += size;
      }
      
      if (responsesData) {
        const size = responsesData.length * 2;
        responsesSize += size;
        totalSize += size;
      }
    }
    
    const formatSize = (bytes: number): string => {
      if (bytes < 1024) return `${bytes} B`;
      if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
      return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
    };
    
    return {
      surveyCount: index.length,
      totalSize,
      surveysSize,
      responsesSize,
      formattedTotalSize: formatSize(totalSize),
      formattedSurveysSize: formatSize(surveysSize),
      formattedResponsesSize: formatSize(responsesSize),
    };
  },
};
