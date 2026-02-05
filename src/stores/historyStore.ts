import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { ReviewRecord } from '@/types';
import { generateId } from '@/utils';

interface HistoryState {
  records: ReviewRecord[];
  addRecord: (record: Omit<ReviewRecord, 'id' | 'createdAt' | 'updatedAt'>) => ReviewRecord;
  updateRecord: (id: string, updates: Partial<ReviewRecord>) => void;
  deleteRecord: (id: string) => void;
  getRecord: (id: string) => ReviewRecord | undefined;
  clearHistory: () => void;
}

export const useHistoryStore = create<HistoryState>()(
  persist(
    (set, get) => ({
      records: [],
      
      addRecord: (recordData) => {
        const now = Date.now();
        const record: ReviewRecord = {
          ...recordData,
          id: generateId(),
          createdAt: now,
          updatedAt: now,
        };
        
        set((state) => ({
          records: [record, ...state.records],
        }));
        
        return record;
      },
      
      updateRecord: (id, updates) =>
        set((state) => ({
          records: state.records.map((r) =>
            r.id === id ? { ...r, ...updates, updatedAt: Date.now() } : r
          ),
        })),
      
      deleteRecord: (id) =>
        set((state) => ({
          records: state.records.filter((r) => r.id !== id),
        })),
      
      getRecord: (id) => get().records.find((r) => r.id === id),
      
      clearHistory: () => set({ records: [] }),
    }),
    {
      name: 'review-history',
    }
  )
);
