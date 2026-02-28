import { useSettingsStore } from '@/stores/settingsStore';
import { AI_MODELS } from '@/shared/constants';
import { COPY } from '@/shared/copy';
import { Check } from '@/shared/icons';

export function ModelSelector() {
  const model = useSettingsStore((s) => s.model);
  const setModel = useSettingsStore((s) => s.setModel);
  const c = COPY.settings.model;

  return (
    <div className="card">
      <h2 className="text-lg font-bold text-gray-800 mb-1">{c.title}</h2>
      <p className="text-sm text-gray-500 mb-4">{c.description}</p>
      <div className="space-y-2">
        {AI_MODELS.map((m) => (
          <label
            key={m.id}
            className={`flex items-center gap-3 p-3 rounded-xl cursor-pointer transition-colors ${
              model === m.id ? 'bg-primary-50 ring-2 ring-primary' : 'bg-surface-50 hover:bg-surface-100'
            }`}
          >
            <input
              type="radio"
              name="model"
              value={m.id}
              checked={model === m.id}
              onChange={() => setModel(m.id)}
              className="hidden"
            />
            <div className="flex-1">
              <p className="font-medium text-gray-800 text-sm">{m.name}</p>
              <p className="text-xs text-gray-400">{m.provider} · {m.description}</p>
            </div>
            {model === m.id && <Check size={18} className="text-primary" />}
          </label>
        ))}
      </div>
    </div>
  );
}
