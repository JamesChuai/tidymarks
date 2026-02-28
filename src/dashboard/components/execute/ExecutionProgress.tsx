import { motion } from 'framer-motion';
import { useExecutionStore } from '@/stores/executionStore';
import { EXECUTION_MESSAGES } from '@/shared/constants';
import { Loader2 } from '@/shared/icons';

export function ExecutionProgress() {
  const progress = useExecutionStore((s) => s.progress);

  if (!progress) return null;

  const percent = progress.totalSteps > 0
    ? ((progress.stepIndex + (progress.total > 0 ? progress.current / progress.total : 0)) / progress.totalSteps) * 100
    : 0;

  return (
    <div className="flex flex-col items-center justify-center min-h-[60vh] px-8">
      <div className="card max-w-md w-full text-center">
        <div className="mb-4"><Loader2 size={48} className="text-primary animate-spin" /></div>
        <p className="text-lg font-medium text-gray-700 mb-2">
          {EXECUTION_MESSAGES[progress.step] || progress.message}
        </p>
        <p className="text-sm text-gray-400 mb-6 truncate max-w-xs mx-auto">{progress.message}</p>

        <div className="w-full bg-surface-200 rounded-full h-3 mb-2">
          <motion.div
            className="bg-primary h-3 rounded-full"
            animate={{ width: `${percent}%` }}
            transition={{ duration: 0.3 }}
          />
        </div>
        <p className="text-xs text-gray-400">
          步骤 {progress.stepIndex + 1}/{progress.totalSteps}
          {progress.total > 0 && ` · ${progress.current}/${progress.total}`}
        </p>

        {progress.errors.length > 0 && (
          <div className="mt-4 text-left bg-warning-50 rounded-lg p-3">
            <p className="text-xs text-warning-600 font-medium mb-1">
              {progress.errors.length} 个警告
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
