import { motion } from 'framer-motion';
import { COPY } from '@/shared/copy';
import type { DiagnosisResult } from '@/shared/types';

interface Props {
  result: DiagnosisResult;
  onNext: () => void;
}

export function TimeDepthPage({ result, onNext }: Props) {
  const c = COPY.diagnosis.timeDepth;
  const oldest = result.oldestBookmark;
  const date = oldest ? new Date(oldest.dateAdded) : null;
  const year = date ? date.getFullYear() : null;
  const month = date ? date.getMonth() + 1 : null;
  const years = date ? Math.floor((Date.now() - date.getTime()) / (365.25 * 24 * 60 * 60 * 1000)) : 0;

  return (
    <div className="flex flex-col items-center justify-center min-h-[70vh] px-8 cursor-pointer" onClick={onNext}>
      <p className="text-gray-500 text-lg mb-6">{c.prefix}</p>
      {year && (
        <motion.div
          initial={{ opacity: 0, scale: 0.5 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.3, duration: 0.6 }}
          className="text-center"
        >
          <div className="text-5xl font-bold text-primary mb-2">{year} 年 {month} 月</div>
          <div className="text-gray-400">{c.suffix(years)}</div>
          {oldest && (
            <div className="mt-6 text-sm text-gray-400 max-w-xs truncate">
              {oldest.title}
            </div>
          )}
        </motion.div>
      )}
      {!year && (
        <div className="text-2xl text-gray-400">暂无数据</div>
      )}
    </div>
  );
}
