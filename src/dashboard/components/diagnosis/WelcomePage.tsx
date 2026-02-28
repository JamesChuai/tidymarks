import { motion } from 'framer-motion';
import { COPY } from '@/shared/copy';

interface Props {
  onStart: () => void;
  isRunning: boolean;
}

export function WelcomePage({ onStart, isRunning }: Props) {
  const c = COPY.diagnosis.welcome;
  return (
    <div className="flex flex-col items-center justify-center min-h-[70vh] px-8">
      <motion.div
        initial={{ scale: 0.8, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ duration: 0.6 }}
        className="text-center"
      >
        <h1 className="text-3xl font-bold text-gray-800 mb-4">{c.title}</h1>
        <p className="text-gray-500 mb-12">{c.subtitle}</p>
        <motion.button
          onClick={onStart}
          disabled={isRunning}
          animate={isRunning ? {} : { scale: [1, 1.05, 1] }}
          transition={{ repeat: Infinity, duration: 2 }}
          className="btn-primary text-lg px-10 py-4 disabled:opacity-50"
        >
          {isRunning ? '正在诊断中……' : c.button}
        </motion.button>
      </motion.div>
    </div>
  );
}
