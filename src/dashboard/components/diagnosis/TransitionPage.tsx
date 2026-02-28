import { motion } from 'framer-motion';
import { useEffect } from 'react';
import { COPY } from '@/shared/copy';

interface Props {
  onNext: () => void;
}

export function TransitionPage({ onNext }: Props) {
  useEffect(() => {
    const timer = setTimeout(onNext, 2500);
    return () => clearTimeout(timer);
  }, [onNext]);

  return (
    <motion.div
      className="flex items-center justify-center min-h-[70vh]"
      initial={{ backgroundColor: 'rgba(255,255,255,1)' }}
      animate={{ backgroundColor: 'rgba(243,244,246,1)' }}
      transition={{ duration: 1.5 }}
    >
      <motion.p
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.3, duration: 0.8 }}
        className="text-3xl text-gray-400 font-light"
      >
        {COPY.diagnosis.transition.text}
      </motion.p>
    </motion.div>
  );
}
