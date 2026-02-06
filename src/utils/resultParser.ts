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
 * Extracts JSON from a markdown string.
 * Handles markdown code blocks (```json ... ```) and raw JSON strings.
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
    // If we have a start brace but no end brace (streaming), try to parse what we have
    // or just take everything from the first brace
    jsonString = jsonString.substring(firstBrace);
  }

  try {
    return JSON.parse(jsonString);
  } catch (error) {
    // Only warn if we have a significant amount of content, to avoid noise during early streaming
    if (jsonString.length > 20) {
      console.warn(
        'Failed to parse JSON from content. Raw string snippet:',
        jsonString.substring(0, 100) + '...',
      );
    }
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
