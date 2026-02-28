import { motion } from 'framer-motion';
import { ChevronRight, Icon } from '@/shared/icons';
import type { DiagnosisResult } from '@/shared/types';

interface Props {
  result: DiagnosisResult;
  onNext: () => void;
}

export function FindingsPage({ result, onNext }: Props) {
  const findings = result.findings;

  return (
    <div className="flex flex-col items-center justify-center min-h-[70vh] px-4">
      <h2 className="text-xl font-bold text-gray-700 mb-8">关键发现</h2>

      <div className="flex gap-4 overflow-x-auto max-w-full pb-4 px-4 snap-x snap-mandatory">
        {findings.map((finding, i) => (
          <motion.div
            key={finding.type}
            initial={{ opacity: 0, x: 50 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: i * 0.15, duration: 0.4 }}
            className="flex-shrink-0 w-64 bg-white rounded-2xl shadow-card p-6 snap-center"
          >
            <div className="mb-3"><Icon name={finding.icon} size={40} className="text-primary" /></div>
            <p className="text-gray-700 text-sm leading-relaxed">{finding.message}</p>
            <div className="mt-4 text-2xl font-bold text-primary">{finding.count}</div>
          </motion.div>
        ))}
      </div>

      <button onClick={onNext} className="btn-primary mt-8 inline-flex items-center gap-1">
        继续 <ChevronRight size={16} />
      </button>
    </div>
  );
}
