import { usePlanStore } from '@/stores/planStore';
import { useExecutionStore } from '@/stores/executionStore';
import { useNavigate } from 'react-router-dom';
import { LayoutList } from '@/shared/icons';
import { PreExecutionConfirm } from '../components/execute/PreExecutionConfirm';
import { ExecutionProgress } from '../components/execute/ExecutionProgress';
import { ExecutionComplete } from '../components/execute/ExecutionComplete';

export function ExecutePage() {
  const navigate = useNavigate();
  const plan = usePlanStore((s) => s.plan);
  const execution = useExecutionStore();

  if (!plan) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] gap-4">
        <LayoutList size={48} className="text-primary" />
        <p className="text-gray-500">请先生成 AI 整理方案</p>
        <button className="btn-primary" onClick={() => navigate('/plan')}>
          生成方案
        </button>
      </div>
    );
  }

  if (execution.status === 'idle') {
    return <PreExecutionConfirm />;
  }

  if (execution.status === 'running') {
    return <ExecutionProgress />;
  }

  if (execution.status === 'done' || execution.status === 'error') {
    return <ExecutionComplete />;
  }

  return null;
}
