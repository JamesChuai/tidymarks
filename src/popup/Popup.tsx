import { useEffect, useState } from 'react';
import { useDiagnosisStore } from '@/stores/diagnosisStore';
import { useSettingsStore } from '@/stores/settingsStore';
import { SCORE_LABELS } from '@/shared/constants';
import { BookOpen, ChevronRight, Icon } from '@/shared/icons';

export function Popup() {
  const [ready, setReady] = useState(false);
  const diagnosis = useDiagnosisStore();
  const settings = useSettingsStore();

  useEffect(() => {
    // Wait for stores to rehydrate from chrome.storage
    const timer = setTimeout(() => setReady(true), 100);
    return () => clearTimeout(timer);
  }, []);

  const openDashboard = (hash = '') => {
    chrome.tabs.create({
      url: chrome.runtime.getURL(`src/dashboard/index.html#${hash}`),
    });
  };

  if (!ready) {
    return (
      <div className="flex items-center justify-center h-full p-8">
        <div className="animate-pulse text-primary text-lg">Loading...</div>
      </div>
    );
  }

  const hasDiagnosis = diagnosis.result !== null;
  const score = diagnosis.result?.totalScore ?? 0;
  const scoreLabel = SCORE_LABELS.find(l => score >= l.min && score <= l.max);

  return (
    <div className="flex flex-col min-h-[480px] p-5 bg-gradient-to-b from-primary-50 to-white">
      {/* Header */}
      <div className="text-center mb-6">
        <h1 className="text-2xl font-bold text-primary">TidyMarks</h1>
        <p className="text-sm text-gray-500 mt-1">你的书签，值得一个家。</p>
      </div>

      {/* Main Content */}
      <div className="flex-1 flex flex-col items-center justify-center gap-4">
        {hasDiagnosis ? (
          <>
            {/* Show diagnosis summary */}
            <div className="text-center">
              <div className="text-5xl mb-2"><Icon name={scoreLabel?.icon ?? 'book-open'} size={48} className="text-primary" /></div>
              <div className="text-4xl font-bold text-primary mb-1">{score}</div>
              <div className="text-sm text-gray-500">{scoreLabel?.label ?? '书签健康评分'}</div>
              {diagnosis.result?.persona && (
                <div className="mt-3 inline-flex items-center gap-1.5 bg-primary-50 text-primary px-3 py-1.5 rounded-full text-sm font-medium">
                  <Icon name={diagnosis.result.persona.icon} size={16} />
                  <span>{diagnosis.result.persona.tag}</span>
                </div>
              )}
            </div>

            <button
              className="btn-primary w-full mt-4"
              onClick={() => openDashboard('/diagnosis')}
            >
              查看完整报告
            </button>

            {!settings.apiKey && (
              <button
                className="btn-secondary w-full"
                onClick={() => openDashboard('/settings')}
              >
                配置 API Key 解锁 AI 整理
              </button>
            )}

            {settings.apiKey && (
              <button
                className="btn-primary w-full bg-success hover:bg-success-600"
                onClick={() => openDashboard('/plan')}
              >
                让 AI 帮你整理
              </button>
            )}
          </>
        ) : (
          <>
            {/* No diagnosis yet */}
            <div className="text-center">
              <div className="mb-3"><BookOpen size={48} className="text-primary" /></div>
              <p className="text-gray-600 text-sm leading-relaxed">
                一键诊断你的书签健康状况<br />
                发现问题，找到方案
              </p>
            </div>

            <button
              className="btn-primary w-full mt-4"
              onClick={() => openDashboard('/diagnosis')}
            >
              开始诊断你的书签
            </button>
          </>
        )}
      </div>

      {/* Footer */}
      <button
        className="text-sm text-gray-400 hover:text-primary transition-colors mt-4 py-2"
        onClick={() => openDashboard('')}
      >
        <span className="inline-flex items-center gap-1">打开完整面板 <ChevronRight size={16} /></span>
      </button>
    </div>
  );
}
