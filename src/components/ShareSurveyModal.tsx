import React, { useState, useEffect } from 'react';
import { Survey } from '../types';

interface ShareSurveyModalProps {
  survey: Survey;
  onClose: () => void;
}

const ShareSurveyModal: React.FC<ShareSurveyModalProps> = ({ survey, onClose }) => {
  const [serverUrl, setServerUrl] = useState('');
  const [copied, setCopied] = useState(false);
  const [detectionStatus, setDetectionStatus] = useState<'detecting' | 'success' | 'failed'>('detecting');

  useEffect(() => {
    const detectServerUrl = async () => {
      try {
        if (window.location.hostname !== 'localhost' && window.location.hostname !== '127.0.0.1') {
          setServerUrl(`${window.location.protocol}//${window.location.host}`);
          setDetectionStatus('success');
          return;
        }

        try {
          const response = await fetch(`${window.location.protocol}//${window.location.host}/api/get-ip`, {
            method: 'GET',
          });
          if (response.ok) {
            const data = await response.json();
            if (data.ip) {
              setServerUrl(`${window.location.protocol}//${data.ip}:${window.location.port || (window.location.protocol === 'https:' ? '443' : '80')}`);
              setDetectionStatus('success');
              return;
            }
          }
        } catch {
          // 忽略错误，继续使用手动输入方式
        }

        const defaultUrl = `${window.location.protocol}//${window.location.host}`;
        setServerUrl(defaultUrl);
        setDetectionStatus('failed');
      } catch {
        setServerUrl(`${window.location.protocol}//${window.location.host}`);
        setDetectionStatus('failed');
      }
    };

    detectServerUrl();
  }, []);

  const surveyUrl = serverUrl ? `${serverUrl}/survey/${survey.id}` : '';

  const handleCopyLink = async () => {
    if (!surveyUrl) return;
    
    try {
      await navigator.clipboard.writeText(surveyUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      const textArea = document.createElement('textarea');
      textArea.value = surveyUrl;
      document.body.appendChild(textArea);
      textArea.select();
      document.execCommand('copy');
      document.body.removeChild(textArea);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const handleOpenInNewTab = () => {
    if (surveyUrl) {
      window.open(surveyUrl, '_blank');
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Escape') {
      onClose();
    }
  };

  return (
    <div 
      className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4"
      onClick={onClose}
      onKeyDown={handleKeyDown}
      role="dialog"
      aria-modal="true"
      aria-labelledby="share-modal-title"
    >
      <div 
        className="bg-white rounded-2xl shadow-2xl max-w-lg w-full max-h-[90vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="p-6 border-b border-secondary-100">
          <div className="flex items-center justify-between">
            <div>
              <h2 id="share-modal-title" className="text-xl font-bold text-secondary-900">
                分享问卷
              </h2>
              <p className="text-sm text-secondary-500 mt-1">
                {survey.title}
              </p>
            </div>
            <button
              onClick={onClose}
              className="p-2 hover:bg-secondary-100 rounded-lg transition-colors"
              aria-label="关闭"
            >
              <svg className="w-5 h-5 text-secondary-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>
        </div>

        <div className="p-6 space-y-6">
          <div className="bg-primary-50 border border-primary-200 rounded-xl p-4">
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 bg-primary-100 rounded-lg flex items-center justify-center flex-shrink-0">
                <svg className="w-5 h-5 text-primary-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                </svg>
              </div>
              <div className="flex-1 min-w-0">
                <h3 className="font-semibold text-primary-800 text-sm">
                  🔒 HTTPS 加密传输
                </h3>
                <p className="text-sm text-primary-700 mt-1">
                  数据传输已启用 HTTPS 加密，填写者的答案会通过加密通道传输到您的本地存储。
                </p>
                {window.location.protocol === 'https:' && (
                  <div className="mt-2 inline-flex items-center gap-1.5 px-2.5 py-1 bg-success-100 text-success-700 rounded-full text-xs font-medium">
                    <svg className="w-3.5 h-3.5" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                    </svg>
                    当前连接已加密
                  </div>
                )}
              </div>
            </div>
          </div>

          <div className="space-y-3">
            <label className="block text-sm font-medium text-secondary-700">
              服务器地址
              {detectionStatus === 'detecting' && (
                <span className="ml-2 text-secondary-400 text-xs">
                  正在检测...
                </span>
              )}
              {detectionStatus === 'failed' && (
                <span className="ml-2 text-warning-600 text-xs">
                  请手动输入您的局域网 IP
                </span>
              )}
            </label>
            <div className="flex gap-2">
              <input
                type="text"
                value={serverUrl}
                onChange={(e) => setServerUrl(e.target.value)}
                placeholder={`例如: ${window.location.protocol}//192.168.1.100:5173`}
                className="flex-1 px-4 py-2.5 border border-secondary-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent text-sm"
              />
            </div>
            
            {detectionStatus === 'failed' && (
              <div className="bg-secondary-50 border border-secondary-200 rounded-lg p-3">
                <p className="text-xs text-secondary-600">
                  <span className="font-medium">如何查看本机 IP：</span>
                  <br />
                  <span className="text-secondary-500">
                    Windows: 按 Win+R，输入 cmd，执行 ipconfig，查看 IPv4 地址
                    <br />
                    macOS/Linux: 打开终端，执行 ifconfig 或 ip addr
                  </span>
                </p>
              </div>
            )}
          </div>

          <div className="space-y-3">
            <label className="block text-sm font-medium text-secondary-700">
              问卷链接
            </label>
            <div className="flex gap-2">
              <input
                type="text"
                value={surveyUrl}
                readOnly
                className="flex-1 px-4 py-2.5 bg-secondary-50 border border-secondary-200 rounded-lg text-secondary-700 text-sm font-mono truncate"
              />
              <button
                onClick={handleCopyLink}
                disabled={!surveyUrl}
                className={`px-5 py-2.5 rounded-lg font-medium text-sm transition-all flex items-center gap-2 ${
                  copied
                    ? 'bg-success-500 text-white'
                    : 'bg-primary-600 text-white hover:bg-primary-700 disabled:bg-secondary-200 disabled:text-secondary-400 disabled:cursor-not-allowed'
                }`}
              >
                {copied ? (
                  <>
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                    </svg>
                    已复制
                  </>
                ) : (
                  <>
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
                    </svg>
                    复制
                  </>
                )}
              </button>
              <button
                onClick={handleOpenInNewTab}
                disabled={!surveyUrl}
                className="px-4 py-2.5 bg-white border border-secondary-200 text-secondary-700 rounded-lg font-medium text-sm hover:bg-secondary-50 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                title="在新标签页打开"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
                </svg>
              </button>
            </div>
          </div>

          <div className="bg-secondary-50 rounded-xl p-4">
            <h3 className="text-sm font-semibold text-secondary-700 mb-2">
              使用方式
            </h3>
            <ol className="text-sm text-secondary-600 space-y-2">
              <li className="flex items-start gap-2">
                <span className="flex-shrink-0 w-5 h-5 bg-primary-100 text-primary-600 rounded-full flex items-center justify-center text-xs font-bold">1</span>
                <span>确认填写者与您连接同一 WiFi 网络</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="flex-shrink-0 w-5 h-5 bg-primary-100 text-primary-600 rounded-full flex items-center justify-center text-xs font-bold">2</span>
                <span>复制上方链接并分享给填写者</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="flex-shrink-0 w-5 h-5 bg-primary-100 text-primary-600 rounded-full flex items-center justify-center text-xs font-bold">3</span>
                <span>填写者在浏览器中打开链接即可填写问卷</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="flex-shrink-0 w-5 h-5 bg-primary-100 text-primary-600 rounded-full flex items-center justify-center text-xs font-bold">4</span>
                <span>填写完成后，数据自动保存到您的本地存储</span>
              </li>
            </ol>
          </div>

          <div className="bg-warning-50 border border-warning-200 rounded-xl p-4">
            <div className="flex items-start gap-3">
              <div className="w-8 h-8 bg-warning-100 rounded-lg flex items-center justify-center flex-shrink-0">
                <svg className="w-4 h-4 text-warning-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                </svg>
              </div>
              <div className="flex-1 min-w-0">
                <h4 className="font-semibold text-warning-800 text-sm">
                  注意事项
                </h4>
                <ul className="text-xs text-warning-700 mt-1 space-y-1">
                  <li>• 数据传输已通过 HTTPS 加密，确保安全性</li>
                  <li>• 使用自签名证书，浏览器可能提示"不安全"，这是正常的，请点击"高级" -> "继续访问"</li>
                  <li>• 数据存储在您的浏览器本地，关闭开发服务器后问卷无法访问</li>
                  <li>• 您和填写者必须连接同一 WiFi 或局域网</li>
                  <li>• 如需长期发布，请考虑部署到服务器或使用内网穿透工具</li>
                  <li>• 定期导出数据进行备份</li>
                </ul>
              </div>
            </div>
          </div>
        </div>

        <div className="p-6 border-t border-secondary-100 bg-secondary-50 rounded-b-2xl">
          <div className="flex items-center justify-end gap-3">
            <button
              onClick={onClose}
              className="px-5 py-2.5 bg-white border border-secondary-200 text-secondary-700 rounded-lg font-medium text-sm hover:bg-secondary-100 transition-colors"
            >
              关闭
            </button>
            <button
              onClick={handleOpenInNewTab}
              disabled={!surveyUrl}
              className="px-5 py-2.5 bg-primary-600 text-white rounded-lg font-medium text-sm hover:bg-primary-700 transition-colors disabled:bg-secondary-200 disabled:text-secondary-400 disabled:cursor-not-allowed flex items-center gap-2"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
              </svg>
              预览问卷
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ShareSurveyModal;
