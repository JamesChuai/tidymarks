import { useState } from 'react';
import { AnimatePresence } from 'framer-motion';
import { useExecutionStore } from '@/stores/executionStore';
import { useNavigate } from 'react-router-dom';
import { Rocket } from '@/shared/icons';
import { PageTransition } from '../components/shared/PageTransition';
import { HealingIntro } from '../components/healing/HealingIntro';
import { HealingScore } from '../components/healing/HealingScore';
import { HealingAchievements } from '../components/healing/HealingAchievements';
import { HealingBackup } from '../components/healing/HealingBackup';
import { HealingFinale } from '../components/healing/HealingFinale';

const TOTAL_PAGES = 5;

export function HealingPage() {
  const [pageIndex, setPageIndex] = useState(0);
  const navigate = useNavigate();
  const execution = useExecutionStore();

  if (execution.status !== 'done') {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] gap-4">
        <Rocket size={48} className="text-primary" />
        <p className="text-gray-500">请先完成书签整理</p>
        <button className="btn-primary" onClick={() => navigate('/execute')}>
          执行整理
        </button>
      </div>
    );
  }

  const next = () => setPageIndex((i) => Math.min(i + 1, TOTAL_PAGES - 1));

  const pages = [
    <HealingIntro key="intro" onNext={next} />,
    <HealingScore key="score" onNext={next} />,
    <HealingAchievements key="achievements" onNext={next} />,
    <HealingBackup key="backup" onNext={next} />,
    <HealingFinale key="finale" />,
  ];

  return (
    <div className="relative min-h-[70vh] overflow-hidden">
      <AnimatePresence mode="wait">
        <PageTransition key={pageIndex}>
          {pages[pageIndex]}
        </PageTransition>
      </AnimatePresence>

      {/* Page indicator */}
      <div className="absolute bottom-6 left-1/2 -translate-x-1/2 flex gap-2">
        {Array.from({ length: TOTAL_PAGES }).map((_, i) => (
          <div
            key={i}
            className={`w-2 h-2 rounded-full transition-all ${
              i === pageIndex
                ? 'bg-success w-6'
                : i < pageIndex
                  ? 'bg-success-300'
                  : 'bg-gray-300'
            }`}
          />
        ))}
      </div>
    </div>
  );
}
