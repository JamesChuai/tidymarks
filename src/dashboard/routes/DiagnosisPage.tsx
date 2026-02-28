import { useState } from 'react';
import { AnimatePresence } from 'framer-motion';
import { ChevronLeft, ChevronRight } from '@/shared/icons';
import { useDiagnosisStore } from '@/stores/diagnosisStore';
import { WelcomePage } from '../components/diagnosis/WelcomePage';
import { TotalCountPage } from '../components/diagnosis/TotalCountPage';
import { TimeDepthPage } from '../components/diagnosis/TimeDepthPage';
import { PersonaPage } from '../components/diagnosis/PersonaPage';
import { TransitionPage } from '../components/diagnosis/TransitionPage';
import { ScorePage } from '../components/diagnosis/ScorePage';
import { FindingsPage } from '../components/diagnosis/FindingsPage';
import { HopePage } from '../components/diagnosis/HopePage';
import { PageTransition } from '../components/shared/PageTransition';
import { runDiagnosis } from '@/lib/diagnosis';
import { useSettingsStore } from '@/stores/settingsStore';

const TOTAL_PAGES = 8;

export function DiagnosisPage() {
  const [pageIndex, setPageIndex] = useState(0);
  const [isRunning, setIsRunning] = useState(false);
  const diagnosis = useDiagnosisStore();
  const excludedFolderIds = useSettingsStore((s) => s.excludedFolderIds);
  const excludedBookmarkIds = useSettingsStore((s) => s.excludedBookmarkIds);

  const startDiagnosis = async () => {
    setIsRunning(true);
    try {
      const result = await runDiagnosis(excludedFolderIds, excludedBookmarkIds);
      diagnosis.setResult(result);
      setPageIndex(1);
    } catch (err) {
      console.error('Diagnosis failed:', err);
    } finally {
      setIsRunning(false);
    }
  };

  const next = () => setPageIndex((i) => Math.min(i + 1, TOTAL_PAGES - 1));
  const prev = () => setPageIndex((i) => Math.max(i - 1, 0));

  const result = diagnosis.result;

  const pages = [
    <WelcomePage key="welcome" onStart={startDiagnosis} isRunning={isRunning} />,
    ...(result
      ? [
          <TotalCountPage key="count" result={result} onNext={next} />,
          <TimeDepthPage key="time" result={result} onNext={next} />,
          <PersonaPage key="persona" result={result} onNext={next} />,
          <TransitionPage key="transition" onNext={next} />,
          <ScorePage key="score" result={result} onNext={next} />,
          <FindingsPage key="findings" result={result} onNext={next} />,
          <HopePage key="hope" result={result} />,
        ]
      : []),
  ];

  return (
    <div className="relative min-h-[70vh] overflow-hidden">
      <AnimatePresence mode="wait">
        <PageTransition key={pageIndex}>
          {pages[pageIndex]}
        </PageTransition>
      </AnimatePresence>

      {/* Page indicator */}
      {result && pageIndex > 0 && (
        <div className="absolute bottom-6 left-1/2 -translate-x-1/2 flex gap-2">
          {Array.from({ length: TOTAL_PAGES }).map((_, i) => (
            <button
              key={i}
              onClick={() => setPageIndex(i)}
              className={`w-2 h-2 rounded-full transition-all ${
                i === pageIndex
                  ? 'bg-primary w-6'
                  : i < pageIndex
                    ? 'bg-primary-300'
                    : 'bg-gray-300'
              }`}
            />
          ))}
        </div>
      )}

      {/* Navigation arrows */}
      {result && pageIndex > 0 && pageIndex < TOTAL_PAGES - 1 && (
        <div className="absolute bottom-6 right-6 flex gap-2">
          <button
            onClick={prev}
            aria-label="上一页"
            className="w-10 h-10 rounded-full bg-white shadow-soft flex items-center justify-center text-gray-400 hover:text-primary transition-colors"
          >
            <ChevronLeft size={18} />
          </button>
          <button
            onClick={next}
            aria-label="下一页"
            className="w-10 h-10 rounded-full bg-primary text-white shadow-soft flex items-center justify-center hover:bg-primary-600 transition-colors"
          >
            <ChevronRight size={18} />
          </button>
        </div>
      )}
    </div>
  );
}
