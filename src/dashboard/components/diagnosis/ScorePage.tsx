import { motion } from 'framer-motion';
import { AnimatedNumber } from '../shared/AnimatedNumber';
import { COPY } from '@/shared/copy';
import { SCORE_LABELS } from '@/shared/constants';
import { Icon } from '@/shared/icons';
import type { DiagnosisResult } from '@/shared/types';

interface Props {
  result: DiagnosisResult;
  onNext: () => void;
}

export function ScorePage({ result, onNext }: Props) {
  const score = result.totalScore;
  const label = SCORE_LABELS.find(l => score >= l.min && score <= l.max);
  const circumference = 2 * Math.PI * 70;
  const progress = score / 100;
  const strokeColor = score >= 70 ? '#10B981' : score >= 50 ? '#F59E0B' : '#EF4444';

  return (
    <div className="flex flex-col items-center justify-center min-h-[70vh] px-8 cursor-pointer" onClick={onNext}>
      <p className="text-gray-500 text-lg mb-8">{COPY.diagnosis.score.title}</p>

      <div className="relative w-48 h-48 mb-6">
        <svg className="w-full h-full -rotate-90" viewBox="0 0 160 160">
          <circle cx="80" cy="80" r="70" fill="none" stroke="#E5E7EB" strokeWidth="10" />
          <motion.circle
            cx="80" cy="80" r="70" fill="none"
            stroke={strokeColor}
            strokeWidth="10"
            strokeLinecap="round"
            strokeDasharray={circumference}
            initial={{ strokeDashoffset: circumference }}
            animate={{ strokeDashoffset: circumference * (1 - progress) }}
            transition={{ duration: 2, ease: 'easeOut' }}
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <AnimatedNumber value={score} className="text-5xl font-bold text-gray-800" duration={2} />
          <span className="text-sm text-gray-400">/100</span>
        </div>
      </div>

      <div className="text-lg text-gray-500">
        {label && <Icon name={label.icon} size={20} className="inline -mt-0.5" />} {label?.label}
      </div>
      <p className="text-sm text-gray-400 mt-2">
        {score < 60 ? COPY.diagnosis.score.needsSpa : COPY.diagnosis.score.lookingGood}
      </p>
    </div>
  );
}
