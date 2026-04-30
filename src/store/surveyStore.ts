import { create } from 'zustand';
import { v4 as uuidv4 } from 'uuid';
import { Survey, Question, QuestionType, SurveyResponse, SurveyResult, CategoryScore, Answer } from '../types';
import { storageService } from '../services/storageService';

interface SurveyState {
  surveys: Survey[];
  responses: SurveyResponse[];
  currentSurvey: Survey | null;
  currentResponse: SurveyResponse | null;
  isInitialized: boolean;

  initialize: () => void;
  createSurvey: (title: string, description: string) => Survey;
  updateSurvey: (id: string, updates: Partial<Survey>) => void;
  deleteSurvey: (id: string) => void;
  setCurrentSurvey: (survey: Survey | null) => void;

  addQuestion: (surveyId: string, type: QuestionType, title: string) => void;
  updateQuestion: (surveyId: string, questionId: string, updates: Partial<Question>) => void;
  deleteQuestion: (surveyId: string, questionId: string) => void;

  startResponse: (surveyId: string) => SurveyResponse;
  updateAnswer: (questionId: string, value: Answer['value']) => void;
  submitResponse: () => SurveyResult;
  calculateResult: (response: SurveyResponse) => SurveyResult;

  getSurveyById: (id: string) => Survey | undefined;
  getResponsesBySurveyId: (surveyId: string) => SurveyResponse[];
  
  exportSurvey: (surveyId: string) => { data: string; filename: string };
  exportAll: () => { data: string; filename: string };
  importData: (jsonString: string) => { success: boolean; surveysImported: number; responsesImported: number };
}

export const useSurveyStore = create<SurveyState>((set, get) => ({
  surveys: [],
  responses: [],
  currentSurvey: null,
  currentResponse: null,
  isInitialized: false,

  initialize: () => {
    if (get().isInitialized) return;
    
    const surveys = storageService.getAllSurveys();
    const responses = storageService.getAllResponses();
    
    set({
      surveys,
      responses,
      isInitialized: true,
    });
    
    console.log(`[Store] Initialized with ${surveys.length} surveys and ${responses.length} responses`);
  },

  createSurvey: (title, description) => {
    const newSurvey: Survey = {
      id: uuidv4(),
      title,
      description,
      createdAt: new Date(),
      updatedAt: new Date(),
      questions: [],
    };
    
    const currentSurveys = get().surveys;
    const updatedSurveys = [...currentSurveys, newSurvey];
    
    storageService.setSurvey(newSurvey);
    storageService.setSurveysIndex(updatedSurveys);
    
    set({ surveys: updatedSurveys });
    
    return newSurvey;
  },

  updateSurvey: (id, updates) => {
    const currentSurveys = get().surveys;
    const updatedSurveys = currentSurveys.map((survey) =>
      survey.id === id
        ? { ...survey, ...updates, updatedAt: new Date() }
        : survey
    );
    
    const updatedSurvey = updatedSurveys.find((s) => s.id === id);
    if (updatedSurvey) {
      storageService.setSurvey(updatedSurvey);
      storageService.setSurveysIndex(updatedSurveys);
    }
    
    set({ surveys: updatedSurveys });
  },

  deleteSurvey: (id) => {
    const currentSurveys = get().surveys;
    const updatedSurveys = currentSurveys.filter((s) => s.id !== id);
    const updatedResponses = get().responses.filter((r) => r.surveyId !== id);
    
    storageService.deleteSurvey(id);
    storageService.setSurveysIndex(updatedSurveys);
    
    set({
      surveys: updatedSurveys,
      responses: updatedResponses,
    });
  },

  setCurrentSurvey: (survey) => {
    set({ currentSurvey: survey });
  },

  addQuestion: (surveyId, type, title) => {
    const newQuestion: Question = {
      id: uuidv4(),
      type,
      title,
      options: [],
      required: true,
    };
    
    const currentSurveys = get().surveys;
    const updatedSurveys = currentSurveys.map((survey) =>
      survey.id === surveyId
        ? {
            ...survey,
            questions: [...survey.questions, newQuestion],
            updatedAt: new Date(),
          }
        : survey
    );
    
    const updatedSurvey = updatedSurveys.find((s) => s.id === surveyId);
    if (updatedSurvey) {
      storageService.setSurvey(updatedSurvey);
      storageService.setSurveysIndex(updatedSurveys);
    }
    
    set({ surveys: updatedSurveys });
  },

  updateQuestion: (surveyId, questionId, updates) => {
    const currentSurveys = get().surveys;
    const updatedSurveys = currentSurveys.map((survey) =>
      survey.id === surveyId
        ? {
            ...survey,
            questions: survey.questions.map((q) =>
              q.id === questionId ? { ...q, ...updates } : q
            ),
            updatedAt: new Date(),
          }
        : survey
    );
    
    const updatedSurvey = updatedSurveys.find((s) => s.id === surveyId);
    if (updatedSurvey) {
      storageService.setSurvey(updatedSurvey);
      storageService.setSurveysIndex(updatedSurveys);
    }
    
    set({ surveys: updatedSurveys });
  },

  deleteQuestion: (surveyId, questionId) => {
    const currentSurveys = get().surveys;
    const updatedSurveys = currentSurveys.map((survey) =>
      survey.id === surveyId
        ? {
            ...survey,
            questions: survey.questions.filter((q) => q.id !== questionId),
            updatedAt: new Date(),
          }
        : survey
    );
    
    const updatedSurvey = updatedSurveys.find((s) => s.id === surveyId);
    if (updatedSurvey) {
      storageService.setSurvey(updatedSurvey);
      storageService.setSurveysIndex(updatedSurveys);
    }
    
    set({ surveys: updatedSurveys });
  },

  startResponse: (surveyId) => {
    const survey = get().getSurveyById(surveyId);
    if (!survey) {
      throw new Error('Survey not found');
    }
    const newResponse: SurveyResponse = {
      id: uuidv4(),
      surveyId,
      answers: [],
      submittedAt: new Date(),
    };
    set({ currentResponse: newResponse });
    return newResponse;
  },

  updateAnswer: (questionId, value) => {
    set((state) => {
      if (!state.currentResponse) return state;

      const existingAnswerIndex = state.currentResponse.answers.findIndex(
        (a) => a.questionId === questionId
      );
      const newAnswer: Answer = { questionId, value };

      let updatedAnswers;
      if (existingAnswerIndex >= 0) {
        updatedAnswers = [...state.currentResponse.answers];
        updatedAnswers[existingAnswerIndex] = newAnswer;
      } else {
        updatedAnswers = [...state.currentResponse.answers, newAnswer];
      }

      return {
        currentResponse: {
          ...state.currentResponse,
          answers: updatedAnswers,
        },
      };
    });
  },

  submitResponse: () => {
    const state = get();
    if (!state.currentResponse) {
      throw new Error('No active response');
    }

    const completedResponse: SurveyResponse = {
      ...state.currentResponse,
      submittedAt: new Date(),
    };

    const result = state.calculateResult(completedResponse);

    const currentResponses = state.responses;
    const updatedResponses = [...currentResponses, completedResponse];
    
    const surveyResponses = updatedResponses.filter(
      (r) => r.surveyId === completedResponse.surveyId
    );
    storageService.setResponses(completedResponse.surveyId, surveyResponses);
    
    set({
      responses: updatedResponses,
      currentResponse: null,
    });

    return result;
  },

  calculateResult: (response) => {
    const survey = get().getSurveyById(response.surveyId);
    if (!survey) {
      throw new Error('Survey not found');
    }

    let totalScore = 0;
    const categoryScores: Map<string, { score: number; maxScore: number }> = new Map();

    survey.questions.forEach((question) => {
      const answer = response.answers.find((a) => a.questionId === question.id);
      if (!answer) return;

      let questionScore = 0;
      let maxQuestionScore = 0;

      switch (question.type) {
        case QuestionType.SINGLE_CHOICE:
        case QuestionType.LIKERT_SCALE: {
          const selectedOption = question.options.find(
            (o) => o.value === answer.value
          );
          if (selectedOption) {
            questionScore = selectedOption.weight ?? selectedOption.value;
          }
          maxQuestionScore = Math.max(
            ...question.options.map((o) => o.weight ?? o.value),
            0
          );
          break;
        }

        case QuestionType.MULTIPLE_CHOICE: {
          const selectedValues = Array.isArray(answer.value)
            ? answer.value
            : [answer.value];
          questionScore = selectedValues.reduce((sum, val) => {
            const option = question.options.find((o) => o.value === val);
            return sum + (option ? option.weight ?? option.value : 0);
          }, 0);
          maxQuestionScore = question.options.reduce(
            (sum, o) => sum + (o.weight ?? o.value),
            0
          );
          break;
        }

        case QuestionType.SLIDER: {
          questionScore = Number(answer.value) || 0;
          maxQuestionScore = question.maxValue || 100;
          break;
        }

        case QuestionType.RANKING: {
          const rankedValues = Array.isArray(answer.value)
            ? answer.value
            : [answer.value];
          const maxRank = question.options.length;
          questionScore = rankedValues.reduce((sum, val, index) => {
            const rankWeight = maxRank - index;
            const option = question.options.find((o) => o.value === val);
            return sum + (option ? (option.weight ?? option.value) * rankWeight : 0);
          }, 0);
          
          const sortedOptions = [...question.options].sort((a, b) => {
            const weightA = a.weight ?? a.value;
            const weightB = b.weight ?? b.value;
            return weightB - weightA;
          });
          
          maxQuestionScore = sortedOptions.reduce(
            (sum, o, index) => sum + (o.weight ?? o.value) * (maxRank - index),
            0
          );
          break;
        }

        default:
          break;
      }

      totalScore += questionScore;

      const category = question.category || '总体';
      if (!categoryScores.has(category)) {
        categoryScores.set(category, { score: 0, maxScore: 0 });
      }
      const cat = categoryScores.get(category)!;
      cat.score += questionScore;
      cat.maxScore += maxQuestionScore;
    });

    const categoryScoreList: CategoryScore[] = Array.from(
      categoryScores.entries()
    ).map(([category, { score, maxScore }]) => ({
      category,
      score,
      maxScore,
      percentage: maxScore > 0 ? (score / maxScore) * 100 : 0,
    }));

    return {
      responseId: response.id,
      surveyId: response.surveyId,
      totalScore,
      categoryScores: categoryScoreList,
      rawAnswers: response.answers,
      submittedAt: response.submittedAt,
    };
  },

  getSurveyById: (id) => {
    return get().surveys.find((s) => s.id === id);
  },

  getResponsesBySurveyId: (surveyId) => {
    return get().responses.filter((r) => r.surveyId === surveyId);
  },

  exportSurvey: (surveyId) => {
    return storageService.exportSurvey(surveyId);
  },

  exportAll: () => {
    return storageService.exportAll();
  },

  importData: (jsonString) => {
    const result = storageService.importData(jsonString);
    
    if (result.success && (result.surveysImported > 0 || result.responsesImported > 0)) {
      const surveys = storageService.getAllSurveys();
      const responses = storageService.getAllResponses();
      
      set({ surveys, responses });
    }
    
    return result;
  },
}));
