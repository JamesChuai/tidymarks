import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import { chromeStorage } from '@/lib/storage';
import type { OrganizationPlan, DiagnosisResult, Assignment } from '@/shared/types';
import { generateFullPlan } from '@/lib/ai';
import { useSettingsStore } from './settingsStore';

type PipelineState = 'idle' | 'taxonomy' | 'assigning' | 'done' | 'error';

interface PlanState {
  plan: OrganizationPlan | null;
  originalPlan: OrganizationPlan | null;
  pipeline: PipelineState;
  progress: { batch: number; total: number };
  error: string | null;

  setPlan: (plan: OrganizationPlan) => void;
  updateAssignment: (url: string, update: Partial<Assignment>) => void;
  resetToOriginal: () => void;
  clear: () => void;
  generatePlan: (diagnosis: DiagnosisResult) => Promise<void>;
}

export const usePlanStore = create<PlanState>()(
  persist(
    (set, get) => ({
      plan: null,
      originalPlan: null,
      pipeline: 'idle',
      progress: { batch: 0, total: 0 },
      error: null,

      setPlan: (plan) => set({
        plan,
        originalPlan: JSON.parse(JSON.stringify(plan)),
        pipeline: 'done',
      }),

      updateAssignment: (url, update) => {
        const plan = get().plan;
        if (!plan) return;
        set({
          plan: {
            ...plan,
            assignments: plan.assignments.map((a) =>
              a.url === url ? { ...a, ...update } : a,
            ),
          },
        });
      },

      resetToOriginal: () => {
        const original = get().originalPlan;
        if (!original) return;
        set({ plan: JSON.parse(JSON.stringify(original)) });
      },

      clear: () => set({
        plan: null,
        originalPlan: null,
        pipeline: 'idle',
        progress: { batch: 0, total: 0 },
        error: null,
      }),

      generatePlan: async (diagnosis) => {
        const { apiKey, model } = useSettingsStore.getState();
        if (!apiKey) return;

        set({ pipeline: 'taxonomy', error: null });

        try {
          const plan = await generateFullPlan({
            apiKey,
            model,
            diagnosis,
            onProgress: (pipeline, batch, total) => {
              set({ pipeline: pipeline as PipelineState, progress: { batch, total } });
            },
          });
          set({
            plan,
            originalPlan: JSON.parse(JSON.stringify(plan)),
            pipeline: 'done',
          });
        } catch (err) {
          set({
            pipeline: 'error',
            error: err instanceof Error ? err.message : 'Unknown error',
          });
        }
      },
    }),
    {
      name: 'tidymarks-plan',
      storage: createJSONStorage(() => chromeStorage),
      partialize: (state) => ({
        plan: state.plan,
        originalPlan: state.originalPlan,
        pipeline: state.pipeline === 'done' ? 'done' : 'idle',
      }),
    },
  ),
);
