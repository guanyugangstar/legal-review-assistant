import { useCallback } from 'react';
import { useReviewStore, useHistoryStore, useConfigStore } from '@/stores';
import { useParseDocument } from './useParseDocument';
import { useInitialReview } from './useInitialReview';
import { useFinalReview } from './useFinalReview';
import { useAutoSearch } from './useAutoSearch';
import type { ReviewType, UserRole, ReviewError } from '@/types';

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
    setAbortController,
    abortController,
  } = useReviewStore();

  const { addRecord, updateRecord } = useHistoryStore();
  const { initialConfig, finalConfig, enableAutoSearch } = useConfigStore();

  const parseMutation = useParseDocument();
  const initialMutation = useInitialReview();
  const finalMutation = useFinalReview();
  const { startAutoSearch } = useAutoSearch();

  const startReview = useCallback(
    async (file: File, reviewType: ReviewType, userRole?: UserRole) => {
      // 创建新的 AbortController
      const controller = new AbortController();
      setAbortController(controller);

      try {
        // 1. 解析文档
        setStatus('parsing');
        clearStreamingContent();

        const parseResult = await parseMutation.mutateAsync(file);

        // 检查是否已取消
        if (controller.signal.aborted) {
          throw new Error('用户取消了审查');
        }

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
            // 检查是否已取消
            if (controller.signal.aborted) {
              throw new Error('用户取消了审查');
            }

            const searchReport = await startAutoSearch(parseResult.content, controller.signal);
            if (searchReport) {
              setKnowledgeContext(searchReport);
              currentKnowledgeContext = searchReport;
            } else {
              currentKnowledgeContext = null;
            }
          } catch (searchErr) {
            // 如果是取消操作，直接抛出
            if (searchErr instanceof Error && searchErr.message === '用户取消了审查') {
              throw searchErr;
            }
            console.error('智能搜索失败，继续审查流程:', searchErr);
            // 搜索失败不应该中断主流程，记录错误但继续
            currentKnowledgeContext = null;
          }
        }

        // 检查是否已取消
        if (controller.signal.aborted) {
          throw new Error('用户取消了审查');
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

        // 检查是否已取消
        if (controller.signal.aborted) {
          throw new Error('用户取消了审查');
        }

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

        // 检查是否已取消
        if (controller.signal.aborted) {
          throw new Error('用户取消了审查');
        }

        // 4. 完成
        updateRecord(record.id, {
          status: 'completed',
          finalResult,
        });

        setStatus('completed');
        setAbortController(null);
      } catch (error) {
        // 如果是用户取消，不显示错误
        if (error instanceof Error && error.message === '用户取消了审查') {
          console.log('审查已被用户取消');
          return;
        }

        // 处理其他错误
        const reviewError = handleReviewError(error);
        setError(reviewError);
        setStatus('error');
        setAbortController(null);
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
      setAbortController,
    ],
  );

  const cancelReview = useCallback(() => {
    if (abortController) {
      abortController.abort();
      setAbortController(null);
      reset();
    }
  }, [abortController, setAbortController, reset]);

  return {
    startReview,
    cancelReview,
    parseMutation,
    initialMutation,
    finalMutation,
    reset,
  };
}

/**
 * 统一错误处理函数
 */
function handleReviewError(error: unknown): ReviewError {
  // 解析错误
  if (error instanceof Error && error.message.includes('解析')) {
    return {
      type: 'parse',
      message: error.message,
      recoverable: true,
    };
  }

  // LLM 服务错误
  if (error instanceof Error && (error.message.includes('API') || error.message.includes('Key'))) {
    return {
      type: 'llm',
      message: `AI 服务调用失败：${error.message}`,
      recoverable: true,
    };
  }

  // 网络错误
  if (error instanceof Error && error.message.includes('fetch')) {
    return {
      type: 'network',
      message: '网络连接失败，请检查网络后重试',
      recoverable: true,
    };
  }

  // 未知错误
  return {
    type: 'unknown',
    message: error instanceof Error ? error.message : '发生未知错误，请重试',
    recoverable: false,
  };
}
