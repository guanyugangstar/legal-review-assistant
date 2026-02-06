import { deepseekService } from '../llm/deepseek';

// ----------------------------------------------------------------------
// Types
// ----------------------------------------------------------------------

interface NeedsAnalysisResult {
  needsSearch: boolean;
  initialTopics: string[];
  reason?: string;
}

interface EvaluationResult {
  relevance: 'high' | 'medium' | 'low';
  reason: string;
}

interface SearchKeywordsResult {
  keywords: string;
  intent: string;
}

interface RefinementResult {
  newTopic: string;
  reason: string;
}

// ----------------------------------------------------------------------
// Core Agent Functions (Stateless)
// ----------------------------------------------------------------------

/**
 * 步骤 1 & 2: 分析文档内容，识别是否需要进行搜索
 */
export async function analyzeDocumentNeeds(docContent: string): Promise<NeedsAnalysisResult> {
  const prompt = `
# Role: 法律审查补充资料专家

## Task
分析用户提交的审查文档内容，判断是否存在“江苏省和南京市地方法规政策”以及“房产和住房保障领域的行业性质法规政策”方面的知识空白。

## Input
文档内容摘要：
${docContent.slice(0, 8000)}... (截取前8000字符)

## Rules
1. 仔细识别文档的核心内容、涉及领域和潜在地理范围。
2. 仅当文档涉及“江苏省/南京市”且涉及“房产/住房保障”领域，且你认为现有通用法律知识不足以覆盖时，才建议搜索。
3. 如果需要搜索，请生成 1-3 个具体的搜索主题（针对具体的条款或应用情景，如“南京市业主委员会成员资格”）。
4. 如果不需要搜索，请说明理由。

## Output Format (JSON Only)
{
  "needsSearch": boolean,
  "initialTopics": string[], // 如果 needsSearch 为 false，此数组为空
  "reason": string
}
`;

  try {
    const response = await deepseekService.generate(prompt, {
      temperature: 0.3,
      enableThinking: false, // 强制关闭思考模式
      response_format: { type: 'json_object' },
    });
    return JSON.parse(response);
  } catch (error) {
    console.error('Agent analysis failed:', error);
    return { needsSearch: false, initialTopics: [], reason: 'Analysis failed' };
  }
}

/**
 * 步骤 3.1: 根据主题提取查询关键词
 */
export async function generateSearchKeywords(topic: string): Promise<SearchKeywordsResult> {
  const prompt = `
# Role: 搜索策略专家

## Task
根据给定的搜索主题，提取用于查询本地知识库的关键词和意图。

## Input
搜索主题：${topic}

## Rules
1. 关键词应简洁精准，适合向量检索。
2. 意图应概括用户想知道的核心问题。

## Output Format (JSON Only)
{
  "keywords": string, // 用空格分隔的关键词
  "intent": string
}
`;

  try {
    const response = await deepseekService.generate(prompt, {
      temperature: 0.3,
      enableThinking: false,
      response_format: { type: 'json_object' },
    });
    return JSON.parse(response);
  } catch (error) {
    return { keywords: topic, intent: topic };
  }
}

/**
 * 步骤 3.2: 评估搜索结果相关性
 */
export async function evaluateRelevance(
  topic: string,
  searchResults: string,
): Promise<EvaluationResult> {
  const prompt = `
# Role: 信息评估专家

## Task
评估检索到的信息是否足以回答搜索主题。

## Input
搜索主题：${topic}
检索结果：
${searchResults.slice(0, 3000)}

## Rules
1. 判断检索结果是否包含了回答主题所需的具体法规、条文或政策细节。
2. 如果包含核心信息，评为 'high'。
3. 如果部分相关但缺失关键细节，评为 'medium'。
4. 如果完全不相关或信息太泛，评为 'low'。

## Output Format (JSON Only)
{
  "relevance": "high" | "medium" | "low",
  "reason": string
}
`;

  try {
    const response = await deepseekService.generate(prompt, {
      temperature: 0.3,
      enableThinking: false,
      response_format: { type: 'json_object' },
    });
    return JSON.parse(response);
  } catch (error) {
    return { relevance: 'low', reason: 'Evaluation failed' };
  }
}

/**
 * 步骤 3.3: 优化查询主题
 */
export async function refineSearchTopic(
  topic: string,
  failureReason: string,
): Promise<RefinementResult> {
  const prompt = `
# Role: 搜索优化专家

## Task
由于之前的搜索结果不佳，请重写搜索主题以尝试获取更好的结果。

## Input
原主题：${topic}
失败原因：${failureReason}

## Rules
1. 尝试使用不同的措辞、同义词或更具体的法律术语。
2. 保持主题的核心意图不变。

## Output Format (JSON Only)
{
  "newTopic": string,
  "reason": string
}
`;

  try {
    const response = await deepseekService.generate(prompt, {
      temperature: 0.5,
      enableThinking: false,
      response_format: { type: 'json_object' },
    });
    return JSON.parse(response);
  } catch (error) {
    return { newTopic: topic, reason: 'Refinement failed' };
  }
}

/**
 * 步骤 3.4: 生成单次外循环的总结
 */
export async function synthesizeTopicResult(topic: string, validResults: string): Promise<string> {
  const prompt = `
# Role: 法律资料整理专员

## Task
根据搜索主题和检索到的相关资料，生成一段简明扼要的总结。

## Input
主题：${topic}
资料：
${validResults}

## Rules
1. 总结应直接回答主题中的问题。
2. 引用具体的法规名称和条款号（如果有）。
3. 如果资料不足，明确指出缺失的部分。
4. **不要**添加任何开场白或结束语，直接输出内容。

## Output
一段纯文本总结。
`;

  try {
    const response = await deepseekService.generate(prompt, {
      temperature: 0.3,
      enableThinking: false,
    });
    return response;
  } catch (error) {
    return `无法生成关于“${topic}”的总结。`;
  }
}

/**
 * 步骤 4: 决定下一步
 */
export async function decideNextStep(
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  _completedTopics: string[],
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  _currentFindings: string,
): Promise<{ continueSearch: boolean; nextTopic?: string }> {
  // 简化逻辑：目前我们由初始分析生成所有主题，这里可以简单地返回 false
  // 或者让 LLM 基于当前发现决定是否需要追加新主题。
  // 为了控制复杂度和 Token 消耗，且遵循 PRD 中的步骤 4 说明，
  // 我们暂时假定初始分析生成的 Topics 已经足够，或者由外层循环控制。
  // 这里保留接口以便未来扩展。
  return Promise.resolve({ continueSearch: false });
}

/**
 * 步骤 5: 生成最终报告
 */
export async function generateFinalReport(allSummaries: string[]): Promise<string> {
  const prompt = `
# Role: 法律审查补充资料专家

## Task
汇总所有搜索主题的调查结果，生成一份最终的补充审查资料报告。

## Input
各主题调查结果：
${allSummaries.map((s, i) => `${i + 1}. ${s}`).join('\n\n')}

## Rules
1. 报告标题为“**补充审查资料报告**”。
2. 结构清晰，分条列出关键发现。
3. 重点突出对审查有帮助的法规依据和政策细节。
4. 必须客观、严谨，引用来源。
5. **不要**包含“根据您的要求”、“经过搜索”等废话，直接呈现报告内容。

## Output
Markdown 格式的报告。
`;

  try {
    const response = await deepseekService.generate(prompt, {
      temperature: 0.3,
      enableThinking: false,
    });
    return response;
  } catch (error) {
    return '生成最终报告失败。';
  }
}
