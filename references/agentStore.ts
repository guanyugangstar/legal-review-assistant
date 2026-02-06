import { create } from 'zustand';

export interface AgentLog {
  step: string;
  content: string;
  timestamp: number;
}

export type SearchStatus =
  | 'idle'
  | 'analyzing'
  | 'searching'
  | 'evaluating'
  | 'generating'
  | 'complete'
  | 'failed';

interface AgentState {
  status: SearchStatus;
  logs: AgentLog[];
  report: string;
  reasoning: string;
  isDeepSearchEnabled: boolean;
  setStatus: (status: SearchStatus) => void;
  addLog: (step: string, content: string) => void;
  setReport: (report: string) => void;
  setReasoning: (reasoning: string) => void;
  reset: () => void;
  toggleDeepSearch: (enabled: boolean) => void;
}

export const useAgentStore = create<AgentState>(set => ({
  status: 'idle',
  logs: [],
  report: '',
  reasoning: '',
  isDeepSearchEnabled: false,
  setStatus: status => set({ status }),
  addLog: (step, content) =>
    set(state => ({ logs: [...state.logs, { step, content, timestamp: Date.now() }] })),
  setReport: report => set({ report }),
  setReasoning: reasoning => set({ reasoning }),
  reset: () => set({ status: 'idle', logs: [], report: '', reasoning: '' }),
  toggleDeepSearch: enabled => set({ isDeepSearchEnabled: enabled }),
}));
