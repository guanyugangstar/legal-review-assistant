import { useCallback } from 'react';
import { useReviewStore, useHistoryStore, useConfigStore } from '@/stores';
import { useParseDocument } from './useParseDocument';
import { useInitialReview } from './useInitialReview';
import { useFinalReview } from './useFinalReview';
import type { ReviewType, UserRole } from '@/types';

export function useReviewFlow() {
  const {
    setStatus,
    setCurrentRecord,
    setError,
    appendStreamingContent,
    clearStreamingContent,
    reset,
    knowledgeContext,
  } = useReviewStore();

  const { addRecord, updateRecord } = useHistoryStore();
  const { initialConfig, finalConfig } = useConfigStore();

  const parseMutation = useParseDocument();
  const initialMutation = useInitialReview();
  const finalMutation = useFinalReview();

  const startReview = useCallback(
    async (file: File, reviewType: ReviewType, userRole?: UserRole) => {
      try {
        // 1. 解析文档
        setStatus('parsing');
        clearStreamingContent();

        const parseResult = await parseMutation.mutateAsync(file);

        // 创建审查记录
        const record = addRecord({
          fileName: parseResult.fileName,
          fileType: parseResult.fileType,
          reviewType,
          userRole,
          initialConfig,
          finalConfig,
          parsedContent: parseResult.content,
          status: 'parsing',
        });

        setCurrentRecord(record);
        setError(null);

        // 2. 初审
        setStatus('initial');

        const initialResult = await initialMutation.mutateAsync({
          content: parseResult.content,
          knowledgeContext: knowledgeContext || undefined,
          options: {
            config: initialConfig,
            reviewType,
            userRole,
          },
          onChunk: appendStreamingContent,
        });

        updateRecord(record.id, {
          status: 'initial',
          initialResult,
        });

        // 3. 复审
        setStatus('final');
        clearStreamingContent();

        const finalResult = await finalMutation.mutateAsync({
          parsedContent: parseResult.content,
          initialResult,
          knowledgeContext: knowledgeContext || undefined,
          options: {
            config: finalConfig,
            reviewType,
            userRole,
          },
          onChunk: appendStreamingContent,
        });

        // 4. 完成
        updateRecord(record.id, {
          status: 'completed',
          finalResult,
        });

        setStatus('completed');
      } catch (error) {
        const reviewError = {
          type: 'unknown' as const,
          message: error instanceof Error ? error.message : '未知错误',
          recoverable: false,
        };

        setError(reviewError);
        setStatus('error');
      }
    },
    [
      setStatus,
      setCurrentRecord,
      setError,
      appendStreamingContent,
      clearStreamingContent,
      addRecord,
      updateRecord,
      initialConfig,
      finalConfig,
      parseMutation,
      initialMutation,
      finalMutation,
      knowledgeContext,
    ],
  );

  return {
    startReview,
    parseMutation,
    initialMutation,
    finalMutation,
    reset,
  };
}
