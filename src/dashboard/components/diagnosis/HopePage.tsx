import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { COPY } from '@/shared/copy';
import { useSettingsStore } from '@/stores/settingsStore';
import { downloadShareCard } from '@/lib/share';
import type { DiagnosisResult } from '@/shared/types';

interface Props {
  result: DiagnosisResult;
}

export function HopePage({ result }: Props) {
  const navigate = useNavigate();
  const apiKey = useSettingsStore(s => s.apiKey);
  const c = COPY.diagnosis.hope;
  const estimatedAfter = Math.min(result.totalScore + 40, 98);

  return (
    <div className="flex flex-col items-center justify-center min-h-[70vh] px-8">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-center gradient-primary rounded-3xl p-12 text-white max-w-md w-full"
      >
        <h2 className="text-3xl font-bold mb-4">{c.title}</h2>
        <p className="text-white/80 mb-2">{c.subtitle}</p>
        <p className="text-lg font-medium mb-8">
          {c.estimate(result.totalScore, estimatedAfter)}
        </p>

        <div className="space-y-3">
          {apiKey ? (
            <button
              onClick={() => navigate('/plan')}
              className="w-full bg-white text-primary font-medium py-3 rounded-xl hover:bg-white/90 transition-colors"
            >
              {c.ctaView}
            </button>
          ) : (
            <button
              onClick={() => navigate('/settings')}
              className="w-full bg-white text-primary font-medium py-3 rounded-xl hover:bg-white/90 transition-colors"
            >
              {c.ctaKey}
            </button>
          )}

          <button
            onClick={() => downloadShareCard('diagnosis', result)}
            className="w-full bg-white/20 text-white font-medium py-3 rounded-xl hover:bg-white/30 transition-colors"
          >
            {c.ctaDownload}
          </button>
        </div>
      </motion.div>
    </div>
  );
}
