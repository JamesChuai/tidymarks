import { usePlanStore } from '@/stores/planStore';
import { useNavigate } from 'react-router-dom';
import { COPY } from '@/shared/copy';
import { FolderCard } from './FolderCard';

interface Props {
  onEdit: () => void;
}

export function PlanOverview({ onEdit }: Props) {
  const navigate = useNavigate();
  const plan = usePlanStore((s) => s.plan);
  const resetToOriginal = usePlanStore((s) => s.resetToOriginal);

  if (!plan) return null;

  const c = COPY.plan.overview;
  const _moveCount = plan.assignments.filter(a => a.action === 'move' || a.action === 'move+rename').length;
  const _renameCount = plan.assignments.filter(a => a.action === 'rename' || a.action === 'move+rename').length;
  const deleteCount = plan.assignments.filter(a => a.action === 'delete').length;
  void _moveCount; void _renameCount;

  return (
    <div className="py-8 px-4 pb-20">
      <div className="text-center mb-8">
        <h1 className="text-2xl font-bold text-gray-800 mb-2">{c.title}</h1>
        <p className="text-gray-500">{c.subtitle(plan.assignments.length)}</p>
        <p className="text-sm text-gray-400 mt-1">{c.editHint}</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-8">
        {plan.taxonomy.map((folder) => (
          <FolderCard
            key={folder.id}
            folder={folder}
            bookmarkCount={plan.assignments.filter(a => a.folderId === folder.id).length}
          />
        ))}
      </div>

      {deleteCount > 0 && (
        <div className="card mb-8">
          <h3 className="text-lg font-bold text-gray-700 mb-4">
            {COPY.plan.deleteSection.title} ({deleteCount})
          </h3>
          <p className="text-sm text-gray-500 mb-4">{COPY.plan.deleteSection.subtitle}</p>
          <div className="space-y-2">
            {plan.assignments.filter(a => a.action === 'delete').map((a) => (
              <div key={a.url} className="flex items-center justify-between py-2 px-3 bg-surface-50 rounded-lg">
                <div className="flex-1 min-w-0">
                  <p className="text-sm text-gray-700 truncate">{a.originalTitle || a.url}</p>
                  {a.reason && <p className="text-xs text-gray-400">{a.reason}</p>}
                </div>
                <button
                  onClick={() => usePlanStore.getState().updateAssignment(a.url, { action: 'move' })}
                  className="text-xs text-primary hover:text-primary-600 font-medium ml-2 shrink-0"
                >
                  {COPY.plan.deleteSection.keepButton}
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="sticky bottom-0 bg-white/80 backdrop-blur-md border-t border-surface-200 py-4 -mx-4 px-4 flex gap-3 justify-center">
        <button onClick={resetToOriginal} className="btn-secondary">
          {c.resetButton}
        </button>
        <button onClick={onEdit} className="btn-secondary">
          编辑方案
        </button>
        <button onClick={() => navigate('/execute')} className="btn-primary">
          {c.executeButton}
        </button>
      </div>
    </div>
  );
}
