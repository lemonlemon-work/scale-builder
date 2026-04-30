import { useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Header from './components/layout/Header';
import HomePage from './pages/HomePage';
import BuilderPage from './pages/BuilderPage';
import SurveysPage from './pages/SurveysPage';
import SurveyPage from './pages/SurveyPage';
import ResultsPage from './pages/ResultsPage';
import { useSurveyStore } from './store/surveyStore';

function App() {
  const initialize = useSurveyStore((state) => state.initialize);

  useEffect(() => {
    initialize();
  }, [initialize]);

  return (
    <Router>
      <div className="min-h-screen flex flex-col">
        <Header />
        <main className="flex-1">
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/builder" element={<BuilderPage />} />
            <Route path="/builder/:surveyId" element={<BuilderPage />} />
            <Route path="/surveys" element={<SurveysPage />} />
            <Route path="/survey/:surveyId" element={<SurveyPage />} />
            <Route path="/results/:surveyId" element={<ResultsPage />} />
          </Routes>
        </main>
        <footer className="bg-gray-50 border-t border-gray-100 py-6">
          <div className="container mx-auto px-4 text-center text-sm text-gray-500">
            <p>Scale Builder - 通用问卷/量表系统</p>
            <p className="mt-1">支持6种题目类型，灵活的权重配置，智能的结果分析</p>
          </div>
        </footer>
      </div>
    </Router>
  );
}

export default App;
