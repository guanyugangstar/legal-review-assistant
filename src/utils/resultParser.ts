export interface ReviewIssue {
  id: string;
  severity: 'high' | 'medium' | 'low';
  category: string;
  title: string;
  description: string;
  location: string;
  legalBasis: string;
}

export interface ReviewSuggestion {
  id: string;
  relatedIssueId: string;
  title: string;
  content: string;
  example: string;
}

export interface InitialReviewData {
  summary: string;
  issues: ReviewIssue[];
  suggestions: ReviewSuggestion[];
}

export interface ReviewEvaluation {
  accuracy: number;
  completeness: number;
  compliance: number;
  reasonableness: number;
  summary: string;
}

export interface ConfirmedIssue {
  originalIssueId: string;
  confirmation: string;
}

export interface CorrectedIssue {
  originalIssueId?: string;
  correction: string;
  reason: string;
}

export interface MissedIssue {
  severity: 'high' | 'medium' | 'low';
  title: string;
  description: string;
  legalBasis: string;
}

export interface FinalReviewData {
  evaluation: ReviewEvaluation;
  confirmedIssues: ConfirmedIssue[];
  correctedIssues: CorrectedIssue[];
  missedIssues: MissedIssue[]; // Use specific interface instead of generic string[]
}

export type ReviewData = InitialReviewData | FinalReviewData;

/**
 * Check if content appears to be in streaming state (incomplete JSON).
 * Returns true if content looks like it's still being streamed.
 */
function isStreamingContent(content: string): boolean {
  const trimmed = content.trim();

  // 1. 如果不以 } 或 ] 结尾，很可能还在流式传输中
  if (!trimmed.endsWith('}') && !trimmed.endsWith(']')) {
    return true;
  }

  // 2. 检查是否有未闭合的字符串（奇数个未转义的引号）
  let inString = false;
  let escaped = false;
  for (let i = 0; i < trimmed.length; i++) {
    const char = trimmed[i];
    if (escaped) {
      escaped = false;
      continue;
    }
    if (char === '\\') {
      escaped = true;
      continue;
    }
    if (char === '"' && !inString) {
      inString = true;
    } else if (char === '"' && inString) {
      inString = false;
    }
  }
  if (inString) {
    return true;
  }

  // 3. 检查 JSON 结构是否完整（括号匹配）
  let braceCount = 0;
  let bracketCount = 0;
  for (const char of trimmed) {
    if (char === '{') braceCount++;
    else if (char === '}') braceCount--;
    else if (char === '[') bracketCount++;
    else if (char === ']') bracketCount--;
  }
  if (braceCount !== 0 || bracketCount !== 0) {
    return true;
  }

  return false;
}

/**
 * Extracts JSON from a markdown string.
 * Handles markdown code blocks (```json ... ```) and raw JSON strings.
 * Returns null for incomplete/streaming content without warning.
 */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function extractJsonFromMarkdown(content: string): any {
  if (!content) return null;

  // Try to find JSON within markdown code blocks
  // Relaxed regex to handle unclosed code blocks (common in streaming)
  const jsonBlockRegex = /```json\s*([\s\S]*?)(?:```|$)/;
  const match = content.match(jsonBlockRegex);

  let jsonString = content;
  if (match && match[1]) {
    jsonString = match[1];
  }

  // Clean up any potential leading/trailing non-JSON characters if not in a block
  jsonString = jsonString.trim();

  // Find the outermost JSON object
  const firstBrace = jsonString.indexOf('{');
  const lastBrace = jsonString.lastIndexOf('}');

  if (firstBrace !== -1 && lastBrace !== -1) {
    jsonString = jsonString.substring(firstBrace, lastBrace + 1);
  } else if (firstBrace !== -1) {
    // If we have a start brace but no end brace (streaming), take everything from the first brace
    jsonString = jsonString.substring(firstBrace);
  }

  // 检查是否处于流式传输状态
  if (isStreamingContent(jsonString)) {
    // 流式传输中，静默返回 null，不触发错误
    return null;
  }

  try {
    return JSON.parse(jsonString);
  } catch (error) {
    // 只有在内容看起来完整但解析失败时才打印警告
    console.warn(
      'Failed to parse JSON from content. Raw string snippet:',
      jsonString.substring(0, 200) + (jsonString.length > 200 ? '...' : ''),
    );
    return null;
  }
}

/**
 * Type guard for InitialReviewData
 */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function isInitialReviewData(data: any): data is InitialReviewData {
  return (
    data &&
    typeof data.summary === 'string' &&
    Array.isArray(data.issues) &&
    Array.isArray(data.suggestions)
  );
}

/**
 * Type guard for FinalReviewData
 */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function isFinalReviewData(data: any): data is FinalReviewData {
  return (
    data &&
    data.evaluation &&
    typeof data.evaluation.summary === 'string' &&
    Array.isArray(data.confirmedIssues)
  );
}
