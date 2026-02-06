import { generateStream } from './deepseek';
import { KnowledgeResult } from '@/types/core';
import { TavilySearchResult } from './tavily';

// Helper to consume stream and get full text (ignoring reasoning for internal logic)
async function generateText(
  messages: Array<{ role: string; content: string }>,
  temperature: number = 0.3
): Promise<string> {
  let fullText = '';
  try {
    const stream = await generateStream(messages, {
      enableThinking: false, // Internal tasks don't need explicit thinking mode unless using deepseek-reasoner
      temperature,
      maxTokens: 4096,
      writingType: 'general-doc', // Placeholder
    });

    for await (const chunk of stream) {
      if (!chunk.startsWith('【思考】')) {
        fullText += chunk;
      }
    }
  } catch (error) {
    console.error('Agent LLM call failed:', error);
    throw error;
  }
  return fullText;
}

export interface AnalysisResult {
  keywords: string[];
  intent: string;
}

export interface EvaluationResult {
  score: 'high' | 'medium' | 'low';
  reasoning: string;
}

export interface RefinementResult {
  newKeywords: string[];
}

// 1. Analyze Query
export const analyzeQuery = async (query: string): Promise<AnalysisResult> => {
  const prompt = `
你是一个专业的搜索意图分析专家。请分析用户的查询，提取关键搜索词和用户意图。

用户查询: "${query}"

请返回 JSON 格式结果，包含：
1. keywords: 搜索关键词数组（优化后的，去除停用词，保留核心实体）
2. intent: 用户查询的核心意图描述

示例:
{
  "keywords": ["住房公积金", "提取条件", "2024"],
  "intent": "查询2024年住房公积金的提取政策和条件"
}
`;

  const response = await generateText([{ role: 'user', content: prompt }]);
  try {
    // Attempt to extract JSON from response (in case of markdown blocks)
    const jsonMatch = response.match(/\{[\s\S]*\}/);
    const jsonStr = jsonMatch ? jsonMatch[0] : response;
    return JSON.parse(jsonStr);
  } catch (e) {
    console.error('Failed to parse analysis result:', e);
    return { keywords: [query], intent: query }; // Fallback
  }
};

// 2. Evaluate Results
export const evaluateResults = async (
  query: string,
  results: (KnowledgeResult | TavilySearchResult)[]
): Promise<EvaluationResult> => {
  if (!results || results.length === 0) {
    return { score: 'low', reasoning: 'No results found.' };
  }

  // Prepare context from results
  const context = results
    .map((r, i) => {
      const content = 'content' in r ? r.content : '';
      const title = 'title' in r ? r.title : 'Unknown';
      return `[${i + 1}] ${title}: ${content.substring(0, 500)}...`; // Truncate for token limit
    })
    .join('\n\n');

  const prompt = `
你是一个严格的信息相关性评估专家。
用户问题: "${query}"

检索到的信息:
${context}

请评估检索到的信息是否包含回答用户问题所需的具体事实和细节。
请忽略信息的格式，专注于语义内容。

请返回 JSON 格式结果：
{
  "score": "high" | "medium" | "low",
  "reasoning": "简要说明评分理由"
}

评分标准：
- high: 包含直接回答问题的核心事实和细节，无需额外搜索。
- medium: 包含部分相关信息，但缺乏关键细节或有时效性问题。
- low: 信息不相关，或仅包含通用描述而无具体回答。
`;

  const response = await generateText([{ role: 'user', content: prompt }]);
  try {
    const jsonMatch = response.match(/\{[\s\S]*\}/);
    const jsonStr = jsonMatch ? jsonMatch[0] : response;
    return JSON.parse(jsonStr);
  } catch (e) {
    console.error('Failed to parse evaluation result:', e);
    return { score: 'medium', reasoning: 'Parse error, defaulting to medium.' };
  }
};

// 3. Refine Query
export const refineQuery = async (
  query: string,
  failureReason: string,
  attemptCount: number
): Promise<RefinementResult> => {
  const prompt = `
搜索任务失败。
原始查询: "${query}"
失败原因: ${failureReason}
当前尝试次数: ${attemptCount}

按照语义相近的原则，请重新生成一组新的搜索关键词，尝试从不同用语或使用更准确的术语来获取结果。

请返回 JSON 格式：
{
  "newKeywords": ["关键词1", "关键词2"]
}
`;

  const response = await generateText([{ role: 'user', content: prompt }]);
  try {
    const jsonMatch = response.match(/\{[\s\S]*\}/);
    const jsonStr = jsonMatch ? jsonMatch[0] : response;
    return JSON.parse(jsonStr);
  } catch (e) {
    return { newKeywords: [query] };
  }
};

// Load template dynamically
const templateModules = import.meta.glob('../../templates/answer_templates.md', {
  query: '?raw',
  import: 'default',
});
async function getAnswerTemplate(): Promise<string> {
  for (const path in templateModules) {
    return (await templateModules[path]()) as string;
  }
  return '';
}

// 4. Generate Report
export const generateSearchReport = async (
  query: string,
  results: (KnowledgeResult | TavilySearchResult)[],
  source: 'local' | 'web' | 'mixed',
  onProgress?: (content: string, reasoning: string) => void
): Promise<string> => {
  const template = await getAnswerTemplate();

  const context = results
    .map((r, i) => {
      const title = 'title' in r ? r.title : 'Unknown';
      const content = 'content' in r ? r.content : '';
      // Identify source type for citation
      const src = 'url' in r ? `URL: ${(r as TavilySearchResult).url}` : `来源: ${title}`;
      return `[文献${i + 1}] ${title}\n${src}\n内容摘要: ${content}`;
    })
    .join('\n\n');

  // Ensure template is clean
  // const cleanTemplate = template.split('## 典型场景回答示例')[0] || template;

  const prompt = `
你是一个专业的文档撰写助手。
用户问题: "${query}"

参考资料 (${source}):
${context}

请严格遵循以下模板格式生成回答文档。
**模板要求**：
${template}

**特别注意**：
1. 必须包含【检索需求】【检索结果】【依据】【说明】【局限性】五个部分。
2. 【依据】部分必须严格引用上述参考资料的编号或来源。
3. 如果参考资料不足以回答问题，请在【局限性】中说明。
4. 保持客观，原文第一性。
5. **严禁**复述上述模板内容，**严禁**输出任何示例场景。直接开始输出针对用户需求的检索结果。

请直接输出 Markdown 内容。
`;

  // Use a higher maxTokens for report generation
  let fullText = '';
  let fullReasoning = '';
  const stream = await generateStream([{ role: 'user', content: prompt }], {
    enableThinking: true,
    temperature: 0.1,
    maxTokens: 8192,
    writingType: 'general-doc',
  });

  for await (const chunk of stream) {
    if (chunk.startsWith('【思考】')) {
      const reasoningChunk = chunk.replace(/^【思考】/, '');
      fullReasoning += reasoningChunk;
      onProgress?.(fullText, fullReasoning);
    } else {
      fullText += chunk;
      onProgress?.(fullText, fullReasoning);
    }
  }
  return fullText;
};
