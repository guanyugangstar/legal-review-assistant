import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { ModelConfig } from '@/types';
import { DEFAULT_INITIAL_CONFIG, DEFAULT_FINAL_CONFIG } from '@/constants';

interface ConfigState {
  initialConfig: ModelConfig;
  finalConfig: ModelConfig;
  enableLocalSearch: boolean;
  setInitialConfig: (config: ModelConfig) => void;
  setFinalConfig: (config: ModelConfig) => void;
  setEnableLocalSearch: (enable: boolean) => void;
  resetConfig: () => void;
}

export const useConfigStore = create<ConfigState>()(
  persist(
    (set) => ({
      initialConfig: DEFAULT_INITIAL_CONFIG,
      finalConfig: DEFAULT_FINAL_CONFIG,
      enableLocalSearch: false,

      setInitialConfig: (config) => set({ initialConfig: config }),

      setFinalConfig: (config) => set({ finalConfig: config }),

      setEnableLocalSearch: (enable) => set({ enableLocalSearch: enable }),

      resetConfig: () =>
        set({
          initialConfig: DEFAULT_INITIAL_CONFIG,
          finalConfig: DEFAULT_FINAL_CONFIG,
          enableLocalSearch: false,
        }),
    }),
    {
      name: 'app-config',
      merge: (persistedState, currentState) => {
        const persisted = persistedState as Partial<ConfigState> | undefined;
        return {
          ...currentState,
          ...persisted,
          enableLocalSearch: persisted?.enableLocalSearch ?? currentState.enableLocalSearch,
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
