import { COPY } from '@/shared/copy';

interface Props {
  onReset: () => void;
  onExecute: () => void;
  onBack: () => void;
}

export function EditToolbar({ onReset, onExecute, onBack }: Props) {
  const c = COPY.plan.overview;

  return (
    <div className="flex items-center justify-between mb-6">
      <div>
        <h1 className="text-xl font-bold text-gray-800">{c.title}</h1>
        <p className="text-sm text-gray-400">{c.editHint}</p>
      </div>
      <div className="flex gap-2">
        <button onClick={onBack} className="btn-secondary text-sm">
          返回概览
        </button>
        <button onClick={onReset} className="btn-secondary text-sm">
          {c.resetButton}
        </button>
        <button onClick={onExecute} className="btn-primary text-sm">
          {c.executeButton}
        </button>
      </div>
    </div>
  );
}
