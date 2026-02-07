import { useCallback } from 'react';
import { useAutoSearchStore } from '../stores/autoSearchStore';
import * as agent from '../services/agent/autoSearchAgent';
import { retrieveKnowledge } from '../services/difyService';
import type { DifyRetrieveResponse } from '../types';

export const useAutoSearch = () => {
  const store = useAutoSearchStore();

  const startAutoSearch = useCallback(
    async (docContent: string, signal?: AbortSignal): Promise<string | null> => {
      store.reset();
      store.setStatus('analyzing');
      store.addLog('系统', '开始分析文档需求...');

      // 检查是否已取消
      if (signal?.aborted) {
        throw new Error('用户取消了审查');
      }

      try {
        // 步骤 1 & 2: 分析文档需求
        const needsResult = await agent.analyzeDocumentNeeds(docContent);

        // 检查是否已取消
        if (signal?.aborted) {
          throw new Error('用户取消了审查');
        }

        if (!needsResult.needsSearch) {
          store.addLog('系统', `无需搜索: ${needsResult.reason || '文档不涉及相关领域'}`);
          store.setStatus('completed');
          return null; // 不需要搜索，返回 null
        }

        store.setStatus('searching');
        const summaries: string[] = [];
        const maxOuterLoops = 3;
        // 使用 slice 限制初始主题数量，防止一次性过多
        const topicsToSearch = needsResult.initialTopics.slice(0, maxOuterLoops);

        store.addLog('系统', `识别到知识空白，准备搜索以下主题: ${topicsToSearch.join(', ')}`);

        // 外循环：遍历每一个主题
        for (const initialTopic of topicsToSearch) {
          // 检查是否已取消
          if (signal?.aborted) {
            throw new Error('用户取消了审查');
          }
          let currentTopic = initialTopic;
          let bestResult = '';
          let bestRelevance = 'low';

          store.setCurrentTopic(currentTopic);
          store.addLog('搜索', `开始检索主题: ${currentTopic}`);

          // 内循环：尝试优化搜索（最多 1 次重试，共 2 次尝试）
          for (let i = 0; i < 2; i++) {
            // 检查是否已取消
            if (signal?.aborted) {
              throw new Error('用户取消了审查');
            }

            // 3.1 提取关键词
            const { keywords } = await agent.generateSearchKeywords(currentTopic);

            const datasetId = import.meta.env.VITE_DIFY_DATASET_ID;
            if (!datasetId) {
              throw new Error('未配置知识库 ID (VITE_DIFY_DATASET_ID)');
            }

            // 调用 Dify 搜索
            const searchData: DifyRetrieveResponse = await retrieveKnowledge(keywords, datasetId);
            const rawResults = searchData.records
              .filter((r) => r.score >= 0.5)
              .map((r) => r.segment.content)
              .join('\n\n');

            if (!rawResults) {
              store.addLog('搜索', `第 ${i + 1} 次尝试未找到结果，准备重试...`);
              // 如果没结果，尝试改写主题
              if (i < 1) {
                const refined = await agent.refineSearchTopic(currentTopic, '未找到任何匹配结果');
                currentTopic = refined.newTopic;
                store.addLog('搜索', `优化搜索词为: ${currentTopic}`);
                continue;
              } else {
                break;
              }
            }

            // 3.2 评估相关性
            const evaluation = await agent.evaluateRelevance(currentTopic, rawResults);
            store.addLog('评估', `结果相关性: ${evaluation.relevance}`);

            if (evaluation.relevance === 'high') {
              bestResult = rawResults;
              bestRelevance = 'high';
              break; // 找到高质量结果，跳出内循环
            } else if (evaluation.relevance === 'medium') {
              // 记录中等结果，但继续尝试优化看能否找到更好的
              if (bestRelevance === 'low') {
                bestResult = rawResults;
                bestRelevance = 'medium';
              }
            }

            // 3.3 如果不是 High，且还有机会，则优化主题
            if (i < 1) {
              const refined = await agent.refineSearchTopic(currentTopic, evaluation.reason);
              currentTopic = refined.newTopic;
              store.addLog('搜索', `优化搜索词为: ${currentTopic}`);
            }
          }

          // 3.4 生成单次总结
          if (bestResult) {
            // 检查是否已取消
            if (signal?.aborted) {
              throw new Error('用户取消了审查');
            }

            store.addLog('总结', `正在生成关于"${initialTopic}"的总结...`);
            const summary = await agent.synthesizeTopicResult(initialTopic, bestResult);
            summaries.push(summary);
          } else {
            store.addLog('系统', `主题“${initialTopic}”未搜索到有效信息。`);
          }
        }

        // 步骤 5: 生成最终报告
        if (summaries.length > 0) {
          // 检查是否已取消
          if (signal?.aborted) {
            throw new Error('用户取消了审查');
          }

          store.setStatus('synthesizing');
          store.addLog('系统', '正在汇总最终补充审查资料报告...');
          const finalReport = await agent.generateFinalReport(summaries);
          store.setReport(finalReport);
          store.setStatus('completed');
          store.addLog('系统', '智能搜索完成。');
          return finalReport;
        } else {
          store.setStatus('completed');
          store.addLog('系统', '智能搜索完成，未发现需补充的有效资料。');
          return null;
        }
      } catch (error) {
        // 如果是用户取消，不记录为错误，重新抛出
        if (error instanceof Error && error.message === '用户取消了审查') {
          console.log('智能搜索已被用户取消');
          throw error;
        }

        console.error('Auto search failed:', error);
        store.setStatus('failed');
        store.addLog(
          '错误',
          `搜索过程中发生错误: ${error instanceof Error ? error.message : String(error)}`,
        );
        return null;
      }
    },
    [store],
  );

  return {
    startAutoSearch,
    ...store,
  };
};
