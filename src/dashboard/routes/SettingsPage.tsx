import { ApiKeySection } from '../components/settings/ApiKeySection';
import { ModelSelector } from '../components/settings/ModelSelector';
import { ExclusionPicker } from '../components/settings/ExclusionPicker';
import { BackupManager } from '../components/settings/BackupManager';

export function SettingsPage() {
  return (
    <div className="max-w-2xl mx-auto py-8 px-4 space-y-6">
      <h1 className="text-2xl font-bold text-gray-800">设置</h1>
      <ApiKeySection />
      <ModelSelector />
      <ExclusionPicker />
      <BackupManager />
    </div>
  );
}
