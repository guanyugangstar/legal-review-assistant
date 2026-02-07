import { create } from 'zustand';
import type { ReviewRecord, ReviewStatus, ReviewError, DifyRetrieveResponse } from '@/types';

interface ReviewState {
  currentRecord: ReviewRecord | null;
  setCurrentRecord: (record: ReviewRecord | null) => void;

  status: ReviewStatus;
  setStatus: (status: ReviewStatus) => void;

  streamingChunks: string[];
  setStreamingContent: (content: string) => void;
  appendStreamingContent: (chunk: string) => void;
  clearStreamingContent: () => void;
  getStreamingContent: () => string;

  error: ReviewError | null;
  setError: (error: ReviewError | null) => void;
  clearError: () => void;

  knowledgeContext: string | null;
  setKnowledgeContext: (context: string | null) => void;

  searchResults: DifyRetrieveResponse['records'] | null;
  setSearchResults: (results: DifyRetrieveResponse['records'] | null) => void;

  isSearching: boolean;
  setIsSearching: (isSearching: boolean) => void;

  abortController: AbortController | null;
  setAbortController: (controller: AbortController | null) => void;

  reset: () => void;
}

const initialState = {
  currentRecord: null,
  status: 'idle' as ReviewStatus,
  streamingChunks: [] as string[],
  error: null,
  knowledgeContext: null,
  searchResults: null,
  isSearching: false,
  abortController: null,
};

export const useReviewStore = create<ReviewState>()((set, get) => ({
  ...initialState,

  setCurrentRecord: (record) => set({ currentRecord: record }),

  setStatus: (status) => set({ status }),

  setStreamingContent: (content) => set({ streamingChunks: [content] }),

  appendStreamingContent: (chunk) =>
    set((state) => ({
      streamingChunks: [...state.streamingChunks, chunk],
    })),

  clearStreamingContent: () => set({ streamingChunks: [] }),

  getStreamingContent: () => get().streamingChunks.join(''),

  setError: (error) => set({ error }),

  clearError: () => set({ error: null }),

  setKnowledgeContext: (context) => set({ knowledgeContext: context }),

  setSearchResults: (results) => set({ searchResults: results }),

  setIsSearching: (isSearching) => set({ isSearching }),

  setAbortController: (controller) => set({ abortController: controller }),

  reset: () => {
    const controller = get().abortController;
    if (controller) {
      controller.abort();
    }
    set(initialState);
  },
}));
