import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import { v4 as uuidv4 } from 'uuid';
import { Survey, Question, QuestionType, SurveyResponse, SurveyResult, CategoryScore, Answer } from '../types';

const STORAGE_KEY = 'scale-builder-survey-store';
const STORAGE_VERSION = 1;

interface DateReviverConfig {
  paths: string[][];
}

const dateReviverConfig: DateReviverConfig = {
  paths: [
    ['surveys', [], 'createdAt'],
    ['surveys', [], 'updatedAt'],
    ['surveys', [], 'questions', [], 'createdAt'],
    ['surveys', [], 'questions', [], 'updatedAt'],
    ['responses', [], 'submittedAt'],
    ['responses', [], 'answers', [], 'answeredAt'],
  ],
};

const parseJSONWithDates = (jsonString: string): unknown => {
  const parsed = JSON.parse(jsonString);
  
  const reviveDates = (obj: unknown, path: string[] = []): unknown => {
    if (obj === null || obj === undefined) return obj;
    
    if (Array.isArray(obj)) {
      return obj.map((item, index) => reviveDates(item, [...path, String(index)]));
    }
    
    if (typeof obj === 'object') {
      const newObj: Record<string, unknown> = {};
      
      for (const [key, value] of Object.entries(obj as Record<string, unknown>)) {
        const currentPath = [...path, key];
        
        const isDatePath = dateReviverConfig.paths.some(configPath => {
          if (configPath.length !== currentPath.length) return false;
          return configPath.every((seg, i) => seg === currentPath[i] || seg === '[]');
        });
        
        if (isDatePath && typeof value === 'string') {
          const date = new Date(value);
          if (!Number.isNaN(date.getTime())) {
            newObj[key] = date;
            continue;
          }
        }
        
        newObj[key] = reviveDates(value, currentPath);
      }
      
      return newObj;
    }
    
    return obj;
  };
  
  return reviveDates(parsed);
};

interface PersistedState {
  surveys: Survey[];
  responses: SurveyResponse[];
}

interface SurveyState extends PersistedState {
  currentSurvey: Survey | null;
  currentResponse: SurveyResponse | null;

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
}

export const useSurveyStore = create<SurveyState>()(
  persist(
    (set, get) => ({
      surveys: [],
      responses: [],
      currentSurvey: null,
      currentResponse: null,

      createSurvey: (title, description) => {
        const newSurvey: Survey = {
          id: uuidv4(),
          title,
          description,
          createdAt: new Date(),
          updatedAt: new Date(),
          questions: [],
        };
        set((state) => ({
          surveys: [...state.surveys, newSurvey],
        }));
        return newSurvey;
      },

      updateSurvey: (id, updates) => {
        set((state) => ({
          surveys: state.surveys.map((survey) =>
            survey.id === id
              ? { ...survey, ...updates, updatedAt: new Date() }
              : survey
          ),
        }));
      },

      deleteSurvey: (id) => {
        set((state) => ({
          surveys: state.surveys.filter((s) => s.id !== id),
        }));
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
        set((state) => ({
          surveys: state.surveys.map((survey) =>
            survey.id === surveyId
              ? {
                  ...survey,
                  questions: [...survey.questions, newQuestion],
                  updatedAt: new Date(),
                }
              : survey
          ),
        }));
      },

      updateQuestion: (surveyId, questionId, updates) => {
        set((state) => ({
          surveys: state.surveys.map((survey) =>
            survey.id === surveyId
              ? {
                  ...survey,
                  questions: survey.questions.map((q) =>
                    q.id === questionId ? { ...q, ...updates } : q
                  ),
                  updatedAt: new Date(),
                }
              : survey
          ),
        }));
      },

      deleteQuestion: (surveyId, questionId) => {
        set((state) => ({
          surveys: state.surveys.map((survey) =>
            survey.id === surveyId
              ? {
                  ...survey,
                  questions: survey.questions.filter((q) => q.id !== questionId),
                  updatedAt: new Date(),
                }
              : survey
          ),
        }));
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

        set((s) => ({
          responses: [...s.responses, completedResponse],
          currentResponse: null,
        }));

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
    }),
    {
      name: STORAGE_KEY,
      version: STORAGE_VERSION,
      storage: createJSONStorage(() => ({
        getItem: (key) => {
          const item = localStorage.getItem(key);
          if (item) {
            try {
              return parseJSONWithDates(item) as PersistedState;
            } catch {
              return null;
            }
          }
          return null;
        },
        setItem: (key, value) => {
          localStorage.setItem(key, JSON.stringify(value));
        },
        removeItem: (key) => {
          localStorage.removeItem(key);
        },
      })),
      partialize: (state) => ({
        surveys: state.surveys,
        responses: state.responses,
      }),
      onRehydrateStorage: () => (state) => {
        console.log('[Persist] 数据已从 LocalStorage 恢复', {
          surveysCount: state?.surveys?.length || 0,
          responsesCount: state?.responses?.length || 0,
        });
      },
    }
  )
);
