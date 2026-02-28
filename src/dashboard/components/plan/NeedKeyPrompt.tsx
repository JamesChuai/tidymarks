import { useNavigate } from 'react-router-dom';
import { COPY } from '@/shared/copy';
import { KeyRound } from '@/shared/icons';

export function NeedKeyPrompt() {
  const navigate = useNavigate();
  const c = COPY.plan.needKey;

  return (
    <div className="flex flex-col items-center justify-center min-h-[60vh] px-8">
      <div className="card max-w-md w-full text-center">
        <div className="mb-4"><KeyRound size={48} className="text-primary" /></div>
        <h2 className="text-xl font-bold text-gray-800 mb-2">{c.title}</h2>
        <p className="text-gray-500 text-sm mb-6">{c.subtitle}</p>
        <div className="text-left bg-surface-50 rounded-xl p-4 mb-6 text-sm text-gray-600 space-y-2">
          <p>{c.step1}</p>
          <p>{c.step2}</p>
          <p>{c.step3}</p>
        </div>
        <button className="btn-primary w-full mb-4" onClick={() => navigate('/settings')}>
          {c.button}
        </button>
        <p className="text-xs text-gray-400">{c.privacy}</p>
      </div>
    </div>
  );
}
