import { motion } from 'framer-motion';
import { COPY } from '@/shared/copy';

interface Props { onNext: () => void; }

export function HealingIntro({ onNext }: Props) {
  return (
    <div className="flex items-center justify-center min-h-[70vh] cursor-pointer" onClick={onNext}>
      <motion.h1
        initial={{ opacity: 0, scale: 0.8 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.8 }}
        className="text-3xl font-bold text-gray-700"
      >
        {COPY.healing.intro}
      </motion.h1>
    </div>
  );
}
