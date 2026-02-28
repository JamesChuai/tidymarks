import { AnimatedNumber } from '../shared/AnimatedNumber';
import { COPY } from '@/shared/copy';
import type { DiagnosisResult } from '@/shared/types';

interface Props {
  result: DiagnosisResult;
  onNext: () => void;
}

export function TotalCountPage({ result, onNext }: Props) {
  const c = COPY.diagnosis.totalCount;
  return (
    <div className="flex flex-col items-center justify-center min-h-[70vh] px-8 cursor-pointer" onClick={onNext}>
      <p className="text-gray-500 text-lg mb-4">{c.prefix}</p>
      <AnimatedNumber value={result.totalBookmarks} className="text-7xl font-bold text-primary" />
      <p className="text-gray-500 text-lg mt-4">{c.suffix}</p>
      <p className="text-gray-400 text-sm mt-2">{c.domains(result.totalDomains)}</p>
    </div>
  );
}
