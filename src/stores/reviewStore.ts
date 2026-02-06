import { create } from 'zustand';
import type { ReviewRecord, ReviewStatus, ReviewError, DifyRetrieveResponse } from '@/types';

interface ReviewState {
  currentRecord: ReviewRecord | null;
  setCurrentRecord: (record: ReviewRecord | null) => void;

  status: ReviewStatus;
  setStatus: (status: ReviewStatus) => void;

  streamingContent: string;
  setStreamingContent: (content: string) => void;
  appendStreamingContent: (chunk: string) => void;
  clearStreamingContent: () => void;

  error: ReviewError | null;
  setError: (error: ReviewError | null) => void;
  clearError: () => void;

  knowledgeContext: string | null;
  setKnowledgeContext: (context: string | null) => void;

  searchResults: DifyRetrieveResponse['records'] | null;
  setSearchResults: (results: DifyRetrieveResponse['records'] | null) => void;

  isSearching: boolean;
  setIsSearching: (isSearching: boolean) => void;

  reset: () => void;
}

const initialState = {
  currentRecord: null,
  status: 'idle' as ReviewStatus,
  streamingContent: '',
  error: null,
  knowledgeContext: null,
  searchResults: null,
  isSearching: false,
};

export const useReviewStore = create<ReviewState>()((set) => ({
  ...initialState,

  setCurrentRecord: (record) => set({ currentRecord: record }),

  setStatus: (status) => set({ status }),

  setStreamingContent: (content) => set({ streamingContent: content }),

  appendStreamingContent: (chunk) =>
    set((state) => ({
      streamingContent: state.streamingContent + chunk,
    })),

  clearStreamingContent: () => set({ streamingContent: '' }),

  setError: (error) => set({ error }),

  clearError: () => set({ error: null }),

  setKnowledgeContext: (context) => set({ knowledgeContext: context }),

  setSearchResults: (results) => set({ searchResults: results }),

  setIsSearching: (isSearching) => set({ isSearching }),

  reset: () => set(initialState),
}));
