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
        if (enableAutoSearch) {
          setStatus('searching');
          // 清空之前可能存在的手动搜索上下文
          setKnowledgeContext(null);

          try {
            const searchReport = await startAutoSearch(parseResult.content);
            if (searchReport) {
              setKnowledgeContext(searchReport);
            }
          } catch (searchErr) {
            console.error('智能搜索失败，继续审查流程:', searchErr);
            // 搜索失败不应该中断主流程，记录错误但继续
          }
        }

        // 2. 初审
        setStatus('initial');

        // 注意：这里需要获取最新的 knowledgeContext
        // 由于闭包问题，直接使用 useReviewStore 的 knowledgeContext 可能不是最新的
        // 但在 enableAutoSearch 为 true 时，我们刚刚更新了 store
        // 下面的 initialMutation 调用时，我们需要传递最新的 context
        // 最好的方式是使用 ref 或者直接传递变量。
        // 这里我们简单起见，如果开启了自动搜索，使用刚刚拿到的结果（如果我们将结果存入局部变量）
        // 但由于 startAutoSearch 也是异步更新 store，我们这里依赖 store 的更新可能有时序问题
        // 更稳妥的是让 initialMutation 内部去取 store，或者我们这里手动传递
        
        // 修正：useReviewStore 的 knowledgeContext 是来自组件渲染时的快照。
        // 在同一个 callback 执行中，store 的值不会变。
        // 所以我们需要手动维护一个 context 变量。
        let currentKnowledgeContext = knowledgeContext;
        
        // 如果开启自动搜索，我们重新从 store 获取或者直接使用返回值？
        // 实际上 startAutoSearch 返回了 report。
        // 让我们稍微调整上面的逻辑。
        
        if (enableAutoSearch) {
           const report = await startAutoSearch(parseResult.content);
           if (report) {
             setKnowledgeContext(report);
             currentKnowledgeContext = report;
           } else {
             currentKnowledgeContext = null;
           }
        }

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
