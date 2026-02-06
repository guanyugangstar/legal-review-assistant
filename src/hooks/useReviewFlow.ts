import { useCallback } from 'react';
import { useReviewStore, useHistoryStore, useConfigStore } from '@/stores';
import { useParseDocument } from './useParseDocument';
import { useInitialReview } from './useInitialReview';
import { useFinalReview } from './useFinalReview';
import { useAutoSearch } from './useAutoSearch';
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
    setKnowledgeContext,
  } = useReviewStore();

  const { addRecord, updateRecord } = useHistoryStore();
  const { initialConfig, finalConfig, enableAutoSearch } = useConfigStore();

  const parseMutation = useParseDocument();
  const initialMutation = useInitialReview();
  const finalMutation = useFinalReview();
  const { startAutoSearch } = useAutoSearch();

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

        // 1.5. 智能搜索 (如果开启)
        let currentKnowledgeContext = knowledgeContext;
        if (enableAutoSearch) {
          setStatus('searching');
          // 清空之前可能存在的手动搜索上下文
          setKnowledgeContext(null);

          try {
            const searchReport = await startAutoSearch(parseResult.content);
            if (searchReport) {
              setKnowledgeContext(searchReport);
              currentKnowledgeContext = searchReport;
            } else {
              currentKnowledgeContext = null;
            }
          } catch (searchErr) {
            console.error('智能搜索失败，继续审查流程:', searchErr);
            // 搜索失败不应该中断主流程，记录错误但继续
            currentKnowledgeContext = null;
          }
        }

        // 2. 初审
        setStatus('initial');

        const initialResult = await initialMutation.mutateAsync({
          content: parseResult.content,
          knowledgeContext: currentKnowledgeContext || undefined,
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
          knowledgeContext: currentKnowledgeContext || undefined,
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
      enableAutoSearch,
      startAutoSearch,
      setKnowledgeContext,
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
