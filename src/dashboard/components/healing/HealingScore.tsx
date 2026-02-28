import { motion } from 'framer-motion';
import { AnimatedNumber } from '../shared/AnimatedNumber';
import { useExecutionStore } from '@/stores/executionStore';
import { COPY } from '@/shared/copy';
import { ArrowRight } from '@/shared/icons';

interface Props { onNext: () => void; }

export function HealingScore({ onNext }: Props) {
  const stats = useExecutionStore((s) => s.stats);
  if (!stats) return null;
  const c = COPY.healing.score;

  return (
    <div className="flex flex-col items-center justify-center min-h-[70vh] cursor-pointer" onClick={onNext}>
      <div className="flex items-center gap-8">
        <div className="text-center opacity-50">
          <div className="text-4xl font-bold text-gray-400">{stats.beforeScore}</div>
          <div className="text-sm text-gray-400">{c.before}</div>
        </div>
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ delay: 0.5, type: 'spring' }}
          className="text-3xl"
        >
          <ArrowRight size={20} className="text-gray-400" />
        </motion.div>
        <div className="text-center">
          <AnimatedNumber value={stats.afterScore} className="text-6xl font-bold text-success" duration={2} />
          <div className="text-sm text-success">{c.after}</div>
        </div>
      </div>
    </div>
  );
}
