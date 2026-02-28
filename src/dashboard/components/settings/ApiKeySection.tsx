import { useState } from 'react';
import { useSettingsStore } from '@/stores/settingsStore';
import { validateApiKey } from '@/lib/ai';
import { COPY } from '@/shared/copy';

export function ApiKeySection() {
  const apiKey = useSettingsStore((s) => s.apiKey);
  const setApiKey = useSettingsStore((s) => s.setApiKey);
  const clearApiKey = useSettingsStore((s) => s.clearApiKey);
  const [input, setInput] = useState(apiKey);
  const [status, setStatus] = useState<'idle' | 'testing' | 'valid' | 'invalid'>('idle');
  const c = COPY.settings.apiKey;

  const handleSave = () => {
    setApiKey(input);
    setStatus('idle');
  };

  const handleTest = async () => {
    setStatus('testing');
    const valid = await validateApiKey(input);
    setStatus(valid ? 'valid' : 'invalid');
  };

  return (
    <div className="card">
      <h2 className="text-lg font-bold text-gray-800 mb-1">{c.title}</h2>
      <p className="text-sm text-gray-500 mb-4">{c.description}</p>
      <div className="flex gap-2 mb-3">
        <input
          type="password"
          value={input}
          onChange={(e) => { setInput(e.target.value); setStatus('idle'); }}
          placeholder={c.placeholder}
          className="flex-1 px-4 py-2 border border-surface-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary/30"
        />
        <button onClick={handleSave} className="btn-primary text-sm py-2">
          {c.saveButton}
        </button>
      </div>
      <div className="flex gap-2 mb-3">
        <button onClick={handleTest} disabled={!input || status === 'testing'} className="btn-secondary text-sm py-1.5">
          {status === 'testing' ? c.testing : c.testButton}
        </button>
        {apiKey && (
          <button onClick={clearApiKey} className="text-sm text-gray-400 hover:text-red-500 transition-colors">
            {c.clearButton}
          </button>
        )}
      </div>
      {status === 'valid' && <p className="text-sm text-success">{c.valid}</p>}
      {status === 'invalid' && <p className="text-sm text-red-500">{c.invalid}</p>}
      <p className="text-xs text-gray-400 mt-3">{c.privacy}</p>
    </div>
  );
}
