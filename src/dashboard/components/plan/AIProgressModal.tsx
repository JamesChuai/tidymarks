import { motion } from 'framer-motion';
import { COPY } from '@/shared/copy';
import { Bot } from '@/shared/icons';

interface Props {
  pipeline: string;
  progress: { batch: number; total: number };
}

export function AIProgressModal({ pipeline, progress }: Props) {
  const c = COPY.plan.generating;
  const message = pipeline === 'taxonomy'
    ? c.taxonomy
    : pipeline === 'assigning'
      ? c.assigning(progress.batch, progress.total)
      : pipeline === 'error'
        ? c.error
        : c.done;

  const percent = pipeline === 'taxonomy'
    ? 20
    : pipeline === 'assigning' && progress.total > 0
      ? 20 + (progress.batch / progress.total) * 80
      : 100;

  return (
    <div className="flex flex-col items-center justify-center min-h-[60vh] px-8">
      <div className="card max-w-sm w-full text-center">
        <div className="mb-4"><Bot size={48} className="text-primary" /></div>
        <p className="text-gray-700 font-medium mb-6">{message}</p>
        <div className="w-full bg-surface-200 rounded-full h-2 mb-2">
          <motion.div
            className="bg-primary h-2 rounded-full"
            initial={{ width: 0 }}
            animate={{ width: `${percent}%` }}
            transition={{ duration: 0.5 }}
          />
        </div>
        <p className="text-xs text-gray-400">{Math.round(percent)}%</p>
      </div>
    </div>
  );
}
