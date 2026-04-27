import React from 'react';
import { Link } from 'react-router-dom';
import { QuestionType } from '../types';

const HomePage: React.FC = () => {
  const features = [
    {
      icon: '📋',
      title: '多种题目类型',
      description: '支持单选题、多选题、李克特量表、文本输入、滑块题、排序题等6种题目类型，满足不同评估场景需求。',
      color: 'from-primary-500 to-primary-600',
    },
    {
      icon: '🛠️',
      title: '可视化构建器',
      description: '通过直观的界面快速创建和编辑问卷，支持权重配置、分类标签，无需编写代码。',
      color: 'from-success-500 to-success-600',
    },
    {
      icon: '📊',
      title: '智能数据分析',
      description: '自动计算总分、分类统计，生成详细的分析报告，让数据说话。',
      color: 'from-warning-500 to-warning-600',
    },
    {
      icon: '🔄',
      title: '高度可扩展',
      description: '灵活的数据结构设计，支持自定义题目类型、计分逻辑和数据持久化。',
      color: 'from-secondary-500 to-secondary-600',
    },
  ];

  const questionTypes = [
    { type: QuestionType.SINGLE_CHOICE, name: '单选题', desc: '选择一个最佳答案', icon: '◯' },
    { type: QuestionType.MULTIPLE_CHOICE, name: '多选题', desc: '选择多个符合条件的答案', icon: '☐' },
    { type: QuestionType.LIKERT_SCALE, name: '李克特量表', desc: '程度评价，如非常同意到非常不同意', icon: '━━━' },
    { type: QuestionType.TEXT_INPUT, name: '文本输入', desc: '开放性问题，用户自由输入', icon: '✎' },
    { type: QuestionType.SLIDER, name: '滑块题', desc: '在连续范围内选择数值', icon: '▬▬▬●' },
    { type: QuestionType.RANKING, name: '排序题', desc: '按照优先级对选项排序', icon: '123' },
  ];

  return (
    <div className="home-page">
      {/* Hero Section */}
      <section className="relative overflow-hidden py-20 sm:py-28 lg:py-32">
        <div className="absolute inset-0 bg-gradient-to-br from-primary-50 via-white to-secondary-50" />
        <div className="absolute inset-0 opacity-30">
          <div className="absolute top-20 left-10 w-72 h-72 bg-primary-200 rounded-full mix-blend-multiply filter blur-3xl animate-pulse" />
          <div className="absolute bottom-20 right-10 w-72 h-72 bg-success-200 rounded-full mix-blend-multiply filter blur-3xl animate-pulse delay-1000" />
        </div>

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-4xl mx-auto">
            <div className="inline-flex items-center gap-2 px-4 py-2 bg-primary-100 text-primary-700 rounded-full text-sm font-medium mb-6">
              <span className="w-2 h-2 bg-primary-500 rounded-full animate-pulse" />
              开箱即用的问卷构建系统
            </div>
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold text-secondary-900 mb-6 leading-tight">
              通用问卷
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary-500 to-success-500">
                /量表系统
              </span>
            </h1>
            <p className="text-lg sm:text-xl text-secondary-600 mb-10 leading-relaxed max-w-2xl mx-auto">
              灵活的题目类型设计、强大的数据收集能力、智能的结果分析，
              让您轻松创建性格测试、自测量表、调查问卷等各类评估工具。
            </p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
              <Link
                to="/builder"
                className="w-full sm:w-auto px-8 py-4 bg-primary-600 text-white font-semibold rounded-xl hover:bg-primary-700 transition-all duration-200 shadow-lg shadow-primary-200 hover:shadow-xl hover:shadow-primary-300 hover:-translate-y-0.5"
              >
                开始创建问卷
              </Link>
              <Link
                to="/surveys"
                className="w-full sm:w-auto px-8 py-4 bg-white text-secondary-700 font-semibold rounded-xl hover:bg-secondary-50 transition-all duration-200 border-2 border-secondary-200 hover:border-secondary-300"
              >
                查看已有问卷
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl sm:text-4xl font-bold text-secondary-900 mb-4">
              核心功能
            </h2>
            <p className="text-lg text-secondary-600 max-w-2xl mx-auto">
              专为各类评估场景设计，从简单的问卷调查到复杂的性格测评，都能轻松应对。
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 lg:gap-8 max-w-5xl mx-auto">
            {features.map((feature, index) => (
              <div
                key={index}
                className="group p-8 bg-secondary-50 rounded-2xl border border-secondary-100 hover:bg-white hover:border-secondary-200 hover:shadow-lg transition-all duration-300"
              >
                <div className={`w-14 h-14 bg-gradient-to-br ${feature.color} rounded-xl flex items-center justify-center text-2xl mb-6 shadow-lg`}>
                  {feature.icon}
                </div>
                <h3 className="text-xl font-semibold text-secondary-900 mb-3">
                  {feature.title}
                </h3>
                <p className="text-secondary-600 leading-relaxed">
                  {feature.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Question Types Section */}
      <section className="py-20 bg-gradient-to-b from-secondary-50 to-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl sm:text-4xl font-bold text-secondary-900 mb-4">
              支持的题目类型
            </h2>
            <p className="text-lg text-secondary-600 max-w-2xl mx-auto">
              6种题目类型，满足不同的评估需求。每种类型都支持权重配置，用于计算最终得分。
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {questionTypes.map((qt) => (
              <div
                key={qt.type}
                className="group p-6 bg-white rounded-xl border border-secondary-200 hover:border-primary-300 hover:shadow-md transition-all duration-300"
              >
                <div className="flex items-start gap-4">
                  <div className="w-12 h-12 bg-primary-50 rounded-lg flex items-center justify-center text-xl font-bold text-primary-600 shrink-0 group-hover:bg-primary-100 transition-colors">
                    {qt.icon}
                  </div>
                  <div>
                    <h3 className="font-semibold text-secondary-900 mb-1">
                      {qt.name}
                    </h3>
                    <p className="text-sm text-secondary-500 leading-relaxed">
                      {qt.desc}
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="relative bg-gradient-to-br from-primary-600 to-primary-700 rounded-3xl p-10 sm:p-16 text-center overflow-hidden">
            <div className="absolute inset-0 opacity-10">
              <div className="absolute top-0 right-0 w-64 h-64 bg-white rounded-full -translate-y-1/2 translate-x-1/2" />
              <div className="absolute bottom-0 left-0 w-96 h-96 bg-white rounded-full translate-y-1/2 -translate-x-1/3" />
            </div>

            <div className="relative">
              <h2 className="text-3xl sm:text-4xl font-bold text-white mb-4">
                准备好开始了吗？
              </h2>
              <p className="text-lg text-primary-100 mb-8 max-w-xl mx-auto">
                创建您的第一份问卷，体验灵活、强大的量表构建系统。
              </p>
              <Link
                to="/builder"
                className="inline-block px-10 py-4 bg-white text-primary-600 font-semibold rounded-xl hover:bg-primary-50 transition-all duration-200 shadow-lg hover:shadow-xl"
              >
                立即开始
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default HomePage;
