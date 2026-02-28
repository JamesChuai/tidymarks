import { useNavigate } from 'react-router-dom';
import { usePlanStore } from '@/stores/planStore';
import { useExecutionStore } from '@/stores/executionStore';
import { executePlan } from '@/lib/executor';
import { COPY } from '@/shared/copy';
import { Rocket } from '@/shared/icons';

export function PreExecutionConfirm() {
  const navigate = useNavigate();
  const plan = usePlanStore((s) => s.plan);
  const execution = useExecutionStore();

  if (!plan) return null;

  const moveCount = plan.assignments.filter(a => a.action === 'move' || a.action === 'move+rename').length;
  const renameCount = plan.assignments.filter(a => a.action === 'rename' || a.action === 'move+rename').length;
  const deleteCount = plan.assignments.filter(a => a.action === 'delete').length;
  const c = COPY.execution.confirm;

  const handleExecute = async () => {
    execution.setStatus('running');
    try {
      const stats = await executePlan(plan, (progress) => {
        execution.setProgress(progress);
      });
      execution.setStats(stats);
    } catch (err) {
      execution.setStatus('error');
    }
  };

  return (
    <div className="flex flex-col items-center justify-center min-h-[60vh] px-8">
      <div className="card max-w-md w-full text-center">
        <div className="mb-4"><Rocket size={48} className="text-primary" /></div>
        <h2 className="text-xl font-bold text-gray-800 mb-2">{c.title}</h2>
        <p className="text-gray-500 text-sm mb-4">{c.subtitle}</p>
        <p className="text-sm text-gray-600 bg-surface-50 rounded-xl p-4 mb-6">
          {c.stats(moveCount, renameCount, deleteCount)}
        </p>
        <div className="flex gap-3">
          <button onClick={() => navigate('/plan')} className="btn-secondary flex-1">
            {c.cancel}
          </button>
          <button onClick={handleExecute} className="btn-primary flex-1">
            {c.button}
          </button>
        </div>
      </div>
    </div>
  );
}
