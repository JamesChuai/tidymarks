import { useEffect, useState } from 'react';
import { listBackups, deleteBackup, restoreFromBackup } from '@/lib/backup';
import { useExecutionStore } from '@/stores/executionStore';
import { COPY } from '@/shared/copy';
import type { BackupManifest } from '@/shared/types';

export function BackupManager() {
  const [backups, setBackups] = useState<BackupManifest[]>([]);
  const canUndo = useExecutionStore((s) => s.canUndo);
  const lastBackup = useExecutionStore((s) => s.lastBackup);
  const markUndone = useExecutionStore((s) => s.markUndone);
  const c = COPY.settings.backup;

  useEffect(() => {
    listBackups().then(setBackups);
  }, []);

  const handleRestore = async (manifest: BackupManifest) => {
    await restoreFromBackup(manifest);
    markUndone();
  };

  const handleDelete = async (id: string) => {
    await deleteBackup(id);
    setBackups(backups.filter(b => b.id !== id));
  };

  const handleUndo = async () => {
    if (!lastBackup) return;
    await restoreFromBackup(lastBackup);
    markUndone();
  };

  return (
    <div className="card">
      <h2 className="text-lg font-bold text-gray-800 mb-1">{c.title}</h2>
      <p className="text-sm text-gray-500 mb-4">{c.description}</p>

      {canUndo && lastBackup && (
        <div className="bg-primary-50 rounded-xl p-4 mb-4">
          <h3 className="text-sm font-medium text-primary mb-1">{c.undoTitle}</h3>
          <p className="text-xs text-gray-500 mb-3">{c.undoDescription}</p>
          <button onClick={handleUndo} className="btn-primary text-sm py-1.5">
            {c.undoButton}
          </button>
        </div>
      )}

      {backups.length === 0 ? (
        <p className="text-sm text-gray-400">{c.noBackups}</p>
      ) : (
        <div className="space-y-2">
          {backups.map((b) => (
            <div key={b.id} className="flex items-center justify-between py-2 px-3 bg-surface-50 rounded-lg">
              <div>
                <p className="text-sm text-gray-700">{new Date(b.timestamp).toLocaleDateString()}</p>
                <p className="text-xs text-gray-400">{b.bookmarkCount} 条书签</p>
              </div>
              <div className="flex gap-2">
                <button onClick={() => handleRestore(b)} className="text-xs text-primary hover:text-primary-600">
                  {c.restoreButton}
                </button>
                <button onClick={() => handleDelete(b.id)} className="text-xs text-gray-400 hover:text-red-500">
                  {c.deleteButton}
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
