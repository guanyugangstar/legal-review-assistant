export const queryKeys = {
  history: ['history'] as const,
  record: (id: string) => ['record', id] as const,
  config: ['config'] as const,
};
