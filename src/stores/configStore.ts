import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { ModelConfig } from '@/types';
import { DEFAULT_INITIAL_CONFIG, DEFAULT_FINAL_CONFIG } from '@/constants';

interface ConfigState {
  initialConfig: ModelConfig;
  finalConfig: ModelConfig;
  enableLocalSearch: boolean;
  enableManualSearch: boolean;
  enableAutoSearch: boolean;
  searchKeywords: string;
  setInitialConfig: (config: ModelConfig) => void;
  setFinalConfig: (config: ModelConfig) => void;
  setEnableLocalSearch: (enable: boolean) => void;
  setEnableManualSearch: (enable: boolean) => void;
  setEnableAutoSearch: (enable: boolean) => void;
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
      enableAutoSearch: false,
      searchKeywords: '',

      setInitialConfig: (config) => set({ initialConfig: config }),

      setFinalConfig: (config) => set({ finalConfig: config }),

      setEnableLocalSearch: (enable) =>
        set((state) => ({
          enableLocalSearch: enable,
          // 如果禁用了本地搜索，则同时禁用手动和自动搜索
          enableManualSearch: enable ? state.enableManualSearch : false,
          enableAutoSearch: enable ? state.enableAutoSearch : false,
        })),

      setEnableManualSearch: (enable) =>
        set((state) => ({
          enableManualSearch: enable,
          // 互斥：如果开启手动，则关闭自动
          enableAutoSearch: enable ? false : state.enableAutoSearch,
        })),

      setEnableAutoSearch: (enable) =>
        set((state) => ({
          enableAutoSearch: enable,
          // 互斥：如果开启自动，则关闭手动
          enableManualSearch: enable ? false : state.enableManualSearch,
        })),

      setSearchKeywords: (keywords) => set({ searchKeywords: keywords }),

      resetConfig: () =>
        set({
          initialConfig: DEFAULT_INITIAL_CONFIG,
          finalConfig: DEFAULT_FINAL_CONFIG,
          enableLocalSearch: false,
          enableManualSearch: false,
          enableAutoSearch: false,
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
          enableAutoSearch: persisted?.enableAutoSearch ?? currentState.enableAutoSearch,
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
