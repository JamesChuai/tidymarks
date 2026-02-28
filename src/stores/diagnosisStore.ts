import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import { chromeStorage } from '@/lib/storage';
import type { DiagnosisResult } from '@/shared/types';

interface DiagnosisState {
  result: DiagnosisResult | null;
  isRunning: boolean;
  setResult: (result: DiagnosisResult) => void;
  setRunning: (running: boolean) => void;
  clear: () => void;
}

export const useDiagnosisStore = create<DiagnosisState>()(
  persist(
    (set) => ({
      result: null,
      isRunning: false,

      setResult: (result) => set({ result, isRunning: false }),
      setRunning: (running) => set({ isRunning: running }),
      clear: () => set({ result: null, isRunning: false }),
    }),
    {
      name: 'tidymarks-diagnosis',
      storage: createJSONStorage(() => chromeStorage),
      partialize: (state) => ({ result: state.result }),
    },
  ),
);
