import { useMutation } from '@tanstack/react-query';
import { parseDocument } from '@/services/parser';
import type { ParseResult } from '@/types/parser';

export function useParseDocument() {
  return useMutation<ParseResult, Error, File>({
    mutationFn: parseDocument,
  });
}
