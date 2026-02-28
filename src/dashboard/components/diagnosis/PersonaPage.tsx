import { motion } from 'framer-motion';
import { COPY } from '@/shared/copy';
import { Icon } from '@/shared/icons';
import type { DiagnosisResult } from '@/shared/types';

interface Props {
  result: DiagnosisResult;
  onNext: () => void;
}

export function PersonaPage({ result, onNext }: Props) {
  return (
    <div className="flex flex-col items-center justify-center min-h-[70vh] px-8 cursor-pointer" onClick={onNext}>
      <p className="text-gray-500 text-lg mb-8">{COPY.diagnosis.persona.prefix}</p>
      <motion.div
        initial={{ scale: 0, rotate: -10 }}
        animate={{ scale: 1, rotate: 0 }}
        transition={{ type: 'spring', stiffness: 200, damping: 15, delay: 0.5 }}
        className="text-center"
      >
        <div className="mb-4"><Icon name={result.persona.icon} size={80} className="text-primary" /></div>
        <div className="text-3xl font-bold text-primary mb-3">{result.persona.tag}</div>
        <div className="text-gray-500 max-w-sm">{result.persona.description}</div>
      </motion.div>
    </div>
  );
}
