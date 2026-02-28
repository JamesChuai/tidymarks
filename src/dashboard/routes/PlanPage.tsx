import { useState } from 'react';
import { useDiagnosisStore } from '@/stores/diagnosisStore';
import { usePlanStore } from '@/stores/planStore';
import { useSettingsStore } from '@/stores/settingsStore';
import { useNavigate } from 'react-router-dom';
import { Search, Bot } from '@/shared/icons';
import { NeedKeyPrompt } from '../components/plan/NeedKeyPrompt';
import { AIProgressModal } from '../components/plan/AIProgressModal';
import { PlanOverview } from '../components/plan/PlanOverview';
import { PlanEditor } from '../components/plan/PlanEditor';

export function PlanPage() {
  const navigate = useNavigate();
  const diagnosis = useDiagnosisStore((s) => s.result);
  const apiKey = useSettingsStore((s) => s.apiKey);
  const plan = usePlanStore();
  const [editing, setEditing] = useState(false);

  if (!diagnosis) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] gap-4">
        <Search size={48} className="text-primary" />
        <p className="text-gray-500">请先完成书签诊断</p>
        <button className="btn-primary" onClick={() => navigate('/diagnosis')}>
          开始诊断
        </button>
      </div>
    );
  }

  if (!apiKey) {
    return <NeedKeyPrompt />;
  }

  if (plan.pipeline === 'idle' && !plan.plan) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] gap-4">
        <Bot size={48} className="text-primary" />
        <h2 className="text-xl font-bold text-gray-800">AI 整理方案</h2>
        <p className="text-gray-500 text-center max-w-md">
          AI 将分析你的 {diagnosis.totalBookmarks} 条书签，<br />
          设计个性化的文件夹结构和命名方案
        </p>
        <button
          className="btn-primary mt-2"
          onClick={() => plan.generatePlan(diagnosis)}
        >
          让 AI 帮你搞定
        </button>
      </div>
    );
  }

  if (plan.pipeline !== 'idle' && plan.pipeline !== 'done') {
    return <AIProgressModal pipeline={plan.pipeline} progress={plan.progress} />;
  }

  if (plan.plan) {
    return editing
      ? <PlanEditor onBack={() => setEditing(false)} />
      : <PlanOverview onEdit={() => setEditing(true)} />;
  }

  return null;
}
