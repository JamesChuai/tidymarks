import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import { chromeStorage } from '@/lib/storage';
import type { Settings } from '@/shared/types';

interface SettingsState extends Settings {
  setApiKey: (key: string) => void;
  clearApiKey: () => void;
  setModel: (model: string) => void;
  setExcludedFolderIds: (ids: string[]) => void;
  toggleExcludedFolder: (id: string) => void;
  setExcludedBookmarkIds: (ids: string[]) => void;
  toggleExcludedBookmark: (id: string) => void;
  setLocale: (locale: 'zh' | 'en') => void;
}

export const useSettingsStore = create<SettingsState>()(
  persist(
    (set, get) => ({
      apiKey: '',
      model: 'openai/gpt-4o-mini',
      excludedFolderIds: [],
      excludedBookmarkIds: [],
      locale: 'zh',

      setApiKey: (key) => set({ apiKey: key }),
      clearApiKey: () => set({ apiKey: '' }),
      setModel: (model) => set({ model }),
      setExcludedFolderIds: (ids) => set({ excludedFolderIds: ids }),
      toggleExcludedFolder: (id) => {
        const current = get().excludedFolderIds;
        if (current.includes(id)) {
          set({ excludedFolderIds: current.filter((x) => x !== id) });
        } else {
          set({ excludedFolderIds: [...current, id] });
        }
      },
      setExcludedBookmarkIds: (ids) => set({ excludedBookmarkIds: ids }),
      toggleExcludedBookmark: (id) => {
        const current = get().excludedBookmarkIds;
        if (current.includes(id)) {
          set({ excludedBookmarkIds: current.filter((x) => x !== id) });
        } else {
          set({ excludedBookmarkIds: [...current, id] });
        }
      },
      setLocale: (locale) => set({ locale }),
    }),
    {
      name: 'tidymarks-settings',
      storage: createJSONStorage(() => chromeStorage),
    },
  ),
);
