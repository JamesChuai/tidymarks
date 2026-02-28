import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { COPY } from '@/shared/copy';
import { useExecutionStore } from '@/stores/executionStore';
import { downloadShareCard } from '@/lib/share';
import { PartyPopper } from '@/shared/icons';

export function HealingFinale() {
  const navigate = useNavigate();
  const stats = useExecutionStore((s) => s.stats);
  const c = COPY.healing.finale;

  return (
    <div className="flex flex-col items-center justify-center min-h-[70vh] px-8">
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        className="text-center"
      >
        <div className="mb-4"><PartyPopper size={48} className="text-primary" /></div>
        <h2 className="text-2xl font-bold text-gray-800 mb-8">{c.title}</h2>
        <div className="space-y-3 max-w-xs mx-auto">
          {stats && (
            <button
              onClick={() => downloadShareCard('healing', stats)}
              className="btn-primary w-full"
            >
              {c.shareButton}
            </button>
          )}
          <button
            onClick={() => navigate('/')}
            className="btn-secondary w-full"
          >
            {c.homeButton}
          </button>
        </div>
      </motion.div>
    </div>
  );
}
