import { create } from 'zustand';

export type AutoSearchStatus =
  | 'idle'
  | 'analyzing'
  | 'searching'
  | 'synthesizing'
  | 'completed'
  | 'failed';

export interface AutoSearchLog {
  step: string;
  content: string;
  timestamp: number;
}

interface AutoSearchState {
  status: AutoSearchStatus;
  logs: AutoSearchLog[];
  report: string;
  currentTopic: string;

  // Actions
  setStatus: (status: AutoSearchStatus) => void;
  addLog: (step: string, content: string) => void;
  setReport: (report: string) => void;
  setCurrentTopic: (topic: string) => void;
  reset: () => void;
}

export const useAutoSearchStore = create<AutoSearchState>((set) => ({
  status: 'idle',
  logs: [],
  report: '',
  currentTopic: '',

  setStatus: (status) => set({ status }),

  addLog: (step, content) =>
    set((state) => ({
      logs: [...state.logs, { step, content, timestamp: Date.now() }],
    })),

  setReport: (report) => set({ report }),

  setCurrentTopic: (currentTopic) => set({ currentTopic }),

  reset: () =>
    set({
      status: 'idle',
      logs: [],
      report: '',
      currentTopic: '',
    }),
}));
