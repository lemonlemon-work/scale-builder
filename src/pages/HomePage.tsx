import React from 'react';
import { Link } from 'react-router-dom';
import { QuestionType } from '../types';

const HomePage: React.FC = () => {
  const features = [
    {
      icon: '📋',
      title: '多种题目类型',
      description: '支持单选题、多选题、李克特量表、文本输入、滑块题、排序题等6种题目类型。',
    },
    {
      icon: '🛠️',
      title: '可视化构建器',
      description: '通过直观的拖拽界面快速创建和编辑问卷，无需编写代码。',
    },
    {
      icon: '📊',
      title: '智能数据分析',
      description: '自动计算得分、分类统计，生成详细的分析报告。',
    },
    {
      icon: '🔄',
      title: '高度可扩展',
      description: '灵活的数据结构设计，支持自定义题目类型和分析逻辑。',
    },
  ];

  const questionTypes = [
    { type: QuestionType.SINGLE_CHOICE, name: '单选题', desc: '选择一个最佳答案' },
    { type: QuestionType.MULTIPLE_CHOICE, name: '多选题', desc: '选择多个符合条件的答案' },
    { type: QuestionType.LIKERT_SCALE, name: '李克特量表', desc: '程度评价，如非常同意到非常不同意' },
    { type: QuestionType.TEXT_INPUT, name: '文本输入', desc: '开放性问题，用户自由输入' },
    { type: QuestionType.SLIDER, name: '滑块题', desc: '在连续范围内选择数值' },
    { type: QuestionType.RANKING, name: '排序题', desc: '按照优先级对选项排序' },
  ];

  return (
    <div className="home-page">
      <section className="hero-section py-20 bg-gradient-to-br from-blue-50 to-indigo-50">
        <div className="container mx-auto px-4 text-center">
          <div className="max-w-3xl mx-auto">
            <h1 className="text-5xl font-bold text-gray-900 mb-6">
              通用问卷/<span className="text-blue-600">量表系统</span>
            </h1>
            <p className="text-xl text-gray-600 mb-10 leading-relaxed">
              灵活的题目类型设计、强大的数据收集能力、智能的结果分析，
              让您轻松创建性格测试、自测量表、调查问卷等各类评估工具。
            </p>
            <div className="flex items-center justify-center gap-4">
              <Link
                to="/builder"
                className="px-8 py-4 bg-blue-600 text-white font-semibold rounded-lg hover:bg-blue-700 transition-colors shadow-lg shadow-blue-200"
              >
                开始创建问卷
              </Link>
              <Link
                to="/surveys"
                className="px-8 py-4 bg-white text-gray-700 font-semibold rounded-lg hover:bg-gray-50 transition-colors border-2 border-gray-200"
              >
                查看已有问卷
              </Link>
            </div>
          </div>
        </div>
      </section>

      <section className="features-section py-20">
        <div className="container mx-auto px-4">
          <h2 className="text-3xl font-bold text-center mb-4">核心功能</h2>
          <p className="text-center text-gray-600 mb-12 max-w-2xl mx-auto">
            专为各类评估场景设计，从简单的问卷调查到复杂的性格测评，都能轻松应对。
          </p>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-4xl mx-auto">
            {features.map((feature, index) => (
              <div
                key={index}
                className="feature-card p-8 bg-white rounded-xl shadow-sm border border-gray-100 hover:shadow-md transition-shadow"
              >
                <div className="text-4xl mb-4">{feature.icon}</div>
                <h3 className="text-xl font-semibold mb-2">{feature.title}</h3>
                <p className="text-gray-600">{feature.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="question-types-section py-20 bg-gray-50">
        <div className="container mx-auto px-4">
          <h2 className="text-3xl font-bold text-center mb-4">支持的题目类型</h2>
          <p className="text-center text-gray-600 mb-12 max-w-2xl mx-auto">
            6种题目类型，满足不同的评估需求。每种类型都支持权重配置，用于计算最终得分。
          </p>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 max-w-6xl mx-auto">
            {questionTypes.map((qt) => (
              <div
                key={qt.type}
                className="question-type-card p-6 bg-white rounded-xl border border-gray-100 hover:border-blue-300 transition-colors"
              >
                <h3 className="text-lg font-semibold mb-2">{qt.name}</h3>
                <p className="text-gray-600 text-sm">{qt.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="cta-section py-20">
        <div className="container mx-auto px-4 text-center">
          <div className="max-w-2xl mx-auto">
            <h2 className="text-3xl font-bold mb-4">准备好开始了吗？</h2>
            <p className="text-gray-600 mb-8">
              创建您的第一份问卷，体验灵活、强大的量表构建系统。
            </p>
            <Link
              to="/builder"
              className="inline-block px-10 py-4 bg-blue-600 text-white font-semibold rounded-lg hover:bg-blue-700 transition-colors shadow-lg shadow-blue-200"
            >
              立即开始
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
};

export default HomePage;
