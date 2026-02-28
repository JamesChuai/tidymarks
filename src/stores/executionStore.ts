import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import { chromeStorage } from '@/lib/storage';
import type { ExecutionProgress, ExecutionStats, BackupManifest } from '@/shared/types';

type ExecutionStatus = 'idle' | 'running' | 'done' | 'error';

interface ExecutionState {
  status: ExecutionStatus;
  progress: ExecutionProgress | null;
  stats: ExecutionStats | null;
  lastBackup: BackupManifest | null;
  canUndo: boolean;

  setStatus: (status: ExecutionStatus) => void;
  setProgress: (progress: ExecutionProgress) => void;
  setStats: (stats: ExecutionStats) => void;
  setLastBackup: (backup: BackupManifest) => void;
  reset: () => void;
  markUndone: () => void;
}

export const useExecutionStore = create<ExecutionState>()(
  persist(
    (set) => ({
      status: 'idle',
      progress: null,
      stats: null,
      lastBackup: null,
      canUndo: false,

      setStatus: (status) => set({ status }),
      setProgress: (progress) => set({ progress }),
      setStats: (stats) => set({ stats, status: 'done', canUndo: true }),
      setLastBackup: (backup) => set({ lastBackup: backup }),
      reset: () => set({
        status: 'idle',
        progress: null,
        stats: null,
      }),
      markUndone: () => set({ canUndo: false, status: 'idle', stats: null }),
    }),
    {
      name: 'tidymarks-execution',
      storage: createJSONStorage(() => chromeStorage),
      partialize: (state) => ({
        stats: state.stats,
        lastBackup: state.lastBackup,
        canUndo: state.canUndo,
        status: state.status === 'done' ? 'done' : 'idle',
      }),
    },
  ),
);
