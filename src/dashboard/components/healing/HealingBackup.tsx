import { COPY } from '@/shared/copy';
import { useExecutionStore } from '@/stores/executionStore';
import { restoreFromBackup } from '@/lib/backup';
import { ShieldCheck } from '@/shared/icons';

interface Props { onNext: () => void; }

export function HealingBackup({ onNext }: Props) {
  const lastBackup = useExecutionStore((s) => s.lastBackup);
  const canUndo = useExecutionStore((s) => s.canUndo);
  const markUndone = useExecutionStore((s) => s.markUndone);
  const c = COPY.healing.backup;

  const handleUndo = async () => {
    if (!lastBackup) return;
    await restoreFromBackup(lastBackup);
    markUndone();
  };

  return (
    <div className="flex flex-col items-center justify-center min-h-[70vh] px-8 cursor-pointer" onClick={onNext}>
      <div className="card max-w-sm w-full text-center">
        <div className="mb-4"><ShieldCheck size={40} className="text-primary" /></div>
        <h2 className="text-lg font-bold text-gray-800 mb-2">{c.title}</h2>
        <p className="text-gray-500 text-sm mb-6">{c.message}</p>
        {canUndo && (
          <button
            onClick={(e) => { e.stopPropagation(); handleUndo(); }}
            className="btn-secondary"
          >
            {c.undoButton}
          </button>
        )}
      </div>
    </div>
  );
}
