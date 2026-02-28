import { useNavigate } from 'react-router-dom';
import { useExecutionStore } from '@/stores/executionStore';
import { COPY } from '@/shared/copy';
import { restoreFromBackup } from '@/lib/backup';
import { CheckCircle2, Package, Pencil, Trash2, FolderPlus, AlertTriangle } from '@/shared/icons';

export function ExecutionComplete() {
  const navigate = useNavigate();
  const stats = useExecutionStore((s) => s.stats);
  const lastBackup = useExecutionStore((s) => s.lastBackup);
  const canUndo = useExecutionStore((s) => s.canUndo);
  const markUndone = useExecutionStore((s) => s.markUndone);
  const c = COPY.execution.complete;

  const handleUndo = async () => {
    if (!lastBackup) return;
    await restoreFromBackup(lastBackup);
    markUndone();
  };

  return (
    <div className="flex flex-col items-center justify-center min-h-[60vh] px-8">
      <div className="card max-w-md w-full text-center">
        <div className="mb-4"><CheckCircle2 size={48} className="text-success" /></div>
        <h2 className="text-xl font-bold text-gray-800 mb-2">{c.title}</h2>
        <p className="text-gray-500 text-sm mb-6">{c.subtitle}</p>

        {stats && (
          <div className="bg-surface-50 rounded-xl p-4 mb-6 text-sm text-left space-y-1">
            <p className="flex items-center gap-1.5"><Package size={16} /> 移动了 {stats.moved} 条书签</p>
            <p className="flex items-center gap-1.5"><Pencil size={16} /> 重命名了 {stats.renamed} 条</p>
            <p className="flex items-center gap-1.5"><Trash2 size={16} /> 清理了 {stats.deleted} 条</p>
            <p className="flex items-center gap-1.5"><FolderPlus size={16} /> 创建了 {stats.foldersCreated} 个文件夹</p>
            {stats.errors.length > 0 && (
              <p className="text-warning-600 flex items-center gap-1.5"><AlertTriangle size={16} /> {stats.errors.length} 个警告</p>
            )}
          </div>
        )}

        <div className="space-y-3">
          <button onClick={() => navigate('/healing')} className="btn-primary w-full">
            {c.seeReport}
          </button>
          {canUndo && (
            <button onClick={handleUndo} className="btn-secondary w-full">
              {c.undo}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
