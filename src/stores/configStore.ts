import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { ModelConfig } from '@/types';
import { DEFAULT_INITIAL_CONFIG, DEFAULT_FINAL_CONFIG } from '@/constants';

interface ConfigState {
  initialConfig: ModelConfig;
  finalConfig: ModelConfig;
  setInitialConfig: (config: ModelConfig) => void;
  setFinalConfig: (config: ModelConfig) => void;
  resetConfig: () => void;
}

export const useConfigStore = create<ConfigState>()(
  persist(
    (set) => ({
      initialConfig: DEFAULT_INITIAL_CONFIG,
      finalConfig: DEFAULT_FINAL_CONFIG,

      setInitialConfig: (config) => set({ initialConfig: config }),

      setFinalConfig: (config) => set({ finalConfig: config }),

      resetConfig: () =>
        set({
          initialConfig: DEFAULT_INITIAL_CONFIG,
          finalConfig: DEFAULT_FINAL_CONFIG,
        }),
    }),
    {
      name: 'app-config',
      merge: (persistedState, currentState) => {
        const persisted = persistedState as Partial<ConfigState> | undefined;
        return {
          ...currentState,
          ...persisted,
          initialConfig: {
            ...currentState.initialConfig,
            ...(persisted?.initialConfig ?? {}),
          },
          finalConfig: {
            ...currentState.finalConfig,
            ...(persisted?.finalConfig ?? {}),
          },
        };
      },
    },
  ),
);
