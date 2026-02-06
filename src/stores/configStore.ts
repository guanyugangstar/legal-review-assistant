import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { ModelConfig } from '@/types';
import { DEFAULT_INITIAL_CONFIG, DEFAULT_FINAL_CONFIG } from '@/constants';

interface ConfigState {
  initialConfig: ModelConfig;
  finalConfig: ModelConfig;
  enableLocalSearch: boolean;
  enableManualSearch: boolean;
  searchKeywords: string;
  setInitialConfig: (config: ModelConfig) => void;
  setFinalConfig: (config: ModelConfig) => void;
  setEnableLocalSearch: (enable: boolean) => void;
  setEnableManualSearch: (enable: boolean) => void;
  setSearchKeywords: (keywords: string) => void;
  resetConfig: () => void;
}

export const useConfigStore = create<ConfigState>()(
  persist(
    (set) => ({
      initialConfig: DEFAULT_INITIAL_CONFIG,
      finalConfig: DEFAULT_FINAL_CONFIG,
      enableLocalSearch: false,
      enableManualSearch: false,
      searchKeywords: '',

      setInitialConfig: (config) => set({ initialConfig: config }),

      setFinalConfig: (config) => set({ finalConfig: config }),

      setEnableLocalSearch: (enable) => set({ enableLocalSearch: enable }),

      setEnableManualSearch: (enable) => set({ enableManualSearch: enable }),

      setSearchKeywords: (keywords) => set({ searchKeywords: keywords }),

      resetConfig: () =>
        set({
          initialConfig: DEFAULT_INITIAL_CONFIG,
          finalConfig: DEFAULT_FINAL_CONFIG,
          enableLocalSearch: false,
          enableManualSearch: false,
          searchKeywords: '',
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
          enableManualSearch: persisted?.enableManualSearch ?? currentState.enableManualSearch,
          searchKeywords: persisted?.searchKeywords ?? currentState.searchKeywords,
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
