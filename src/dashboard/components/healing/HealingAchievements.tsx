import { motion } from 'framer-motion';
import { useExecutionStore } from '@/stores/executionStore';
import { COPY } from '@/shared/copy';
import { Check } from '@/shared/icons';

interface Props { onNext: () => void; }

export function HealingAchievements({ onNext }: Props) {
  const stats = useExecutionStore((s) => s.stats);
  if (!stats) return null;
  const c = COPY.healing.achievements;

  const items = [
    c.moved(stats.moved),
    c.renamed(stats.renamed),
    c.deleted(stats.deleted),
    c.folders(stats.foldersCreated),
  ];

  return (
    <div className="flex flex-col items-center justify-center min-h-[70vh] px-8 cursor-pointer" onClick={onNext}>
      <h2 className="text-xl font-bold text-gray-700 mb-8">{c.title}</h2>
      <div className="space-y-4 max-w-sm w-full">
        {items.map((item, i) => (
          <motion.div
            key={i}
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: i * 0.3 }}
            className="flex items-center gap-3 bg-success-50 rounded-xl p-4"
          >
            <Check size={18} className="text-success" />
            <span className="text-gray-700">{item}</span>
          </motion.div>
        ))}
      </div>
    </div>
  );
}
