import React from 'react';
import { Link, useLocation } from 'react-router-dom';

const Header: React.FC = () => {
  const location = useLocation();

  const isActive = (path: string) => {
    return location.pathname === path ? 'text-blue-600' : 'text-gray-600 hover:text-gray-900';
  };

  return (
    <header className="bg-white shadow-sm sticky top-0 z-50">
      <div className="container mx-auto px-4 py-4">
        <div className="flex items-center justify-between">
          <Link to="/" className="flex items-center gap-2">
            <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-blue-600 rounded-lg flex items-center justify-center">
              <svg
                className="w-6 h-6 text-white"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4"
                />
              </svg>
            </div>
            <div>
              <h1 className="text-xl font-bold text-gray-900">Scale Builder</h1>
              <p className="text-xs text-gray-500">通用问卷/量表系统</p>
            </div>
          </Link>

          <nav className="flex items-center gap-6">
            <Link to="/" className={`font-medium transition-colors ${isActive('/')}`}>
              首页
            </Link>
            <Link
              to="/builder"
              className={`font-medium transition-colors ${isActive('/builder')}`}
            >
              构建器
            </Link>
            <Link
              to="/surveys"
              className={`font-medium transition-colors ${isActive('/surveys')}`}
            >
              我的问卷
            </Link>
          </nav>
        </div>
      </div>
    </header>
  );
};

export default Header;
