import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { ReviewRecord, ReviewStatus, ReviewError } from '@/types';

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
  
  reset: () => void;
}

const initialState = {
  currentRecord: null,
  status: 'idle' as ReviewStatus,
  streamingContent: '',
  error: null,
};

export const useReviewStore = create<ReviewState>()(
  persist(
    (set) => ({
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
      
      reset: () => set(initialState),
    }),
    {
      name: 'review-state',
      partialize: (state) => ({
        status: state.status,
        currentRecord: state.currentRecord,
      }),
    }
  )
);
