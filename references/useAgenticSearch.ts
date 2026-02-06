import { useCallback } from 'react';
import { useKnowledge } from './useKnowledge';
import { analyzeQuery, evaluateResults, refineQuery, generateSearchReport } from '@/services/agent';
import { searchWeb, TavilySearchResult } from '@/services/tavily';
import { useAgentStore } from '@/stores/agentStore';
import { KnowledgeResult } from '@/types/core';

// Helper to extract core content from report
export const extractCoreContent = (report: string): string => {
  try {
    // Remove template noise if present (in case LLM reproduced it)
    const cleanReport = report.replace(/^[\s\S]*?(?=【检索结果】)/, '');

    const answerMatch = cleanReport.match(/【检索结果】([\s\S]*?)(?=【依据】|$)/);
    const evidenceMatch = cleanReport.match(/【依据】([\s\S]*?)(?=【说明】|$)/);

    let content = '';
    if (answerMatch && answerMatch[1]) {
      content += `检索结果: ${answerMatch[1].trim()}\n\n`;
    }
    if (evidenceMatch && evidenceMatch[1]) {
      content += `依据来源: ${evidenceMatch[1].trim()}`;
    }

    return content || cleanReport; // Fallback to cleanReport if parsing fails
  } catch (e) {
    return report;
  }
};

export const useAgenticSearch = () => {
  const { queryKnowledgeAsync } = useKnowledge();
  const {
    setStatus,
    addLog,
    setReport,
    setReasoning,
    reset,
    isDeepSearchEnabled,
    toggleDeepSearch,
  } = useAgentStore();

  // 新增：重置智能搜索状态
  const resetSearch = useCallback(() => {
    reset();
    toggleDeepSearch(false);
  }, [reset, toggleDeepSearch]);

  const startSearch = useCallback(
    async (initialQuery: string) => {
      reset();
      setStatus('analyzing');

      let currentQuery = initialQuery;
      let attempt = 0;
      const MAX_RETRIES = 3;
      let finalResults: (KnowledgeResult | TavilySearchResult)[] = [];
      let source: 'local' | 'web' | 'mixed' = 'local';
      const datasetId = import.meta.env.VITE_DIFY_DATASET_ID;

      try {
        // Step 1: Analyze
        addLog('分析', `正在分析用户意图: "${initialQuery}"`);
        const analysis = await analyzeQuery(initialQuery);
        addLog('分析完成', `意图: ${analysis.intent}, 关键词: ${analysis.keywords.join(', ')}`);
        currentQuery = analysis.keywords.join(' ');

        // Loop
        while (attempt <= MAX_RETRIES) {
          setStatus('searching');
          addLog('检索', `正在执行第 ${attempt + 1} 次知识库检索... (Query: ${currentQuery})`);

          const results = await queryKnowledgeAsync({
            query: currentQuery,
            datasetId,
            options: { score_threshold: 0.3 },
          });

          setStatus('evaluating');
          addLog('评估', `检索到 ${results.length} 条记录，正在评估相关性...`);

          const evaluation = await evaluateResults(initialQuery, results);
          addLog('评估完成', `评分: ${evaluation.score}, 理由: ${evaluation.reasoning}`);

          // Accept High or Medium score
          if (
            evaluation.score === 'high' ||
            (evaluation.score === 'medium' && results.length > 0)
          ) {
            finalResults = results;
            break;
          }

          // Retry logic
          attempt++;
          if (attempt <= MAX_RETRIES) {
            setStatus('analyzing');
            addLog('重试', `相关性不足，正在优化查询词... (尝试 ${attempt}/${MAX_RETRIES})`);
            const refinement = await refineQuery(initialQuery, evaluation.reasoning, attempt);
            currentQuery = refinement.newKeywords.join(' ');
            addLog('优化完成', `新关键词: ${currentQuery}`);
          } else {
            // Fallback to Web Search
            setStatus('searching');
            addLog('兜底', `本地检索失败，切换至网络搜索 (Tavily)...`);
            source = 'web';
            const webResults = await searchWeb(initialQuery);
            finalResults = webResults;
            addLog('网络搜索', `获取到 ${webResults.length} 条网络结果`);
            break; // Stop loop after web search
          }
        }

        // Step 6: Generate
        setStatus('generating');
        addLog('生成', '正在生成结构化报告...');
        const reportContent = await generateSearchReport(
          initialQuery,
          finalResults,
          source,
          (content, reasoning) => {
            setReport(content);
            setReasoning(reasoning);
          }
        );
        setReport(reportContent);
        addLog('完成', '深度搜索报告已生成');
        setStatus('complete');

        // Extract only the 【检索结果】 and 【依据】 sections for context injection
        // This prevents the full report (including headers, questions, limitations) from polluting the writing context
        const cleanContent = extractCoreContent(reportContent);
        return cleanContent;
      } catch (error) {
        console.error('Agentic search failed:', error);
        addLog('错误', `搜索过程中断: ${error instanceof Error ? error.message : String(error)}`);
        setStatus('failed');
        throw error;
      }
    },
    [queryKnowledgeAsync, setStatus, addLog, setReport, setReasoning, reset]
  );

  return {
    startSearch,
    reset: resetSearch,
    isDeepSearchEnabled,
  };
};
