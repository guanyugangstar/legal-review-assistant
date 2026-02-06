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

  // Attempt to fix common JSON issues in streaming content (unclosed strings, unclosed objects)
  // This is a basic heuristic approach
  if (firstBrace !== -1 && lastBrace === -1) {
     // Try to close the JSON string if it looks like it ended abruptly
     try {
        // Just checking if we can parse it as is first
        return JSON.parse(jsonString);
     } catch (e) {
        // If it fails, it might be incomplete. 
        // We generally return null for incomplete JSON during streaming to avoid flashing partial UI
        // or errors. The component handles null by showing the raw markdown or a loading state.
        // So actually, explicitly returning null here for incomplete JSON is safer than trying to auto-close
        // which might produce valid but semantically wrong data.
        
        // However, the user reported a case where "Raw string snippet" was logged.
        // This means it reached the catch block below.
     }
  }

  try {
    return JSON.parse(jsonString);
  } catch (error) {
    // Only warn if we have a significant amount of content, to avoid noise during early streaming
    // AND if we are sure it's meant to be the final content (which we can't easily know here without a flag)
    // BUT we can reduce noise by checking if it *looks* like a truncated JSON
    
    // If the string doesn't end with '}' or ']', it's likely truncated.
    // In this case, it's expected behavior during streaming, so we shouldn't warn.
    const trimmed = jsonString.trim();
    const isLikelyTruncated = !trimmed.endsWith('}') && !trimmed.endsWith(']');
    
    if (jsonString.length > 50 && !isLikelyTruncated) {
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
