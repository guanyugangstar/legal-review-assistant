import React, { useState, useMemo } from 'react';
import { Card } from '@/components/common/Card';
import { Button } from '@/components/common/Button';
import { MarkdownRenderer } from './MarkdownRenderer';
import { StructuredReview } from './structured/StructuredReview';
import { ThinkingModal } from './modals/ThinkingModal';
import { ReviewActions } from './ReviewActions';
import { useReviewStore, useHistoryStore } from '@/stores';
import { formatTime } from '@/utils';
import { extractJsonFromMarkdown } from '@/utils/resultParser';
import { generateMarkdownReport } from '@/utils/reportGenerator';

export const ReviewResult: React.FC = () => {
  const { currentRecord, reset } = useReviewStore();
  const { getRecord } = useHistoryStore();

  if (!currentRecord) return null;

  const record = getRecord(currentRecord.id);
  if (!record) return null;

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between bg-surface/90 backdrop-blur-xl p-6 rounded-xl border border-white/50 shadow-md">
        <div>
          <h2 className="text-2xl font-heading font-bold text-primary flex items-center gap-3">
            <span className="p-2.5 bg-primary/10 rounded-xl text-primary shadow-sm border border-primary/10">
              <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
                />
              </svg>
            </span>
            <span className="tracking-tight">{record.fileName}</span>
          </h2>
          <div className="flex items-center gap-4 mt-3 ml-14">
            <span className="text-sm text-text-secondary font-medium">
              {formatTime(record.createdAt)}
            </span>
            <span
              className={`text-xs px-2.5 py-1 rounded-md font-semibold tracking-wide uppercase ${
                record.reviewType === 'contract'
                  ? 'bg-blue-50 text-blue-700 border border-blue-100'
                  : 'bg-amber-50 text-amber-700 border border-amber-100'
              }`}
            >
              {record.reviewType === 'contract' ? '合同审查' : '政策审查'}
            </span>
          </div>
        </div>
        <div className="flex gap-3">
          <Button variant="secondary" onClick={reset} className="shadow-sm">
            重新审查
          </Button>
        </div>
      </div>

      {record.initialResult && <ReviewSection title="初审意见" content={record.initialResult} />}

      {record.finalResult && (
        <ReviewSection title="复审意见" content={record.finalResult} defaultExpanded={false} />
      )}
    </div>
  );
};

const ReviewSection: React.FC<{
  title: string;
  content: string;
  defaultExpanded?: boolean;
}> = ({ title, content, defaultExpanded = true }) => {
  const [isExpanded, setIsExpanded] = useState(defaultExpanded);
  const [viewMode, setViewMode] = useState<'structured' | 'markdown'>('structured');
  const [hasParseError, setHasParseError] = useState(false);
  const [isThinkingOpen, setIsThinkingOpen] = useState(false);
  const [isCopied, setIsCopied] = useState(false);

  // Reset parse error when content changes (e.g. during streaming or regeneration)
  React.useEffect(() => {
    setHasParseError(false);
  }, [content]);

  // Extract thinking content and clean content
  const { thinkingContent, cleanContent } = useMemo(() => {
    const thinkMatch = content.match(/<think>([\s\S]*?)(?:<\/think>|$)/);
    return {
      thinkingContent: thinkMatch ? thinkMatch[1] : null,
      cleanContent: content.replace(/<think>[\s\S]*?(?:<\/think>|$)/, '').trim(),
    };
  }, [content]);

  const handleCopyReport = () => {
    try {
      // Try to parse as structured data first to generate a nice report
      const data = extractJsonFromMarkdown(cleanContent);
      let textToCopy = cleanContent;

      if (data) {
        textToCopy = generateMarkdownReport(data);
      }

      navigator.clipboard.writeText(textToCopy);
      setIsCopied(true);
      setTimeout(() => setIsCopied(false), 2000);
    } catch (e) {
      // Fallback to raw content
      navigator.clipboard.writeText(cleanContent);
      setIsCopied(true);
      setTimeout(() => setIsCopied(false), 2000);
    }
  };

  return (
    <Card className="transition-all duration-300 hover:shadow-xl border-t-4 border-t-transparent hover:border-t-primary/20">
      <div className="flex items-center justify-between mb-6 pb-4 border-b border-gray-100/50">
        <h3 className="text-xl font-heading font-bold text-primary flex items-center gap-3">
          <span className="w-1.5 h-6 bg-cta rounded-full shadow-sm"></span>
          {title}
        </h3>
        <div className="flex items-center gap-3">
          <ReviewActions
            onShowThinking={() => setIsThinkingOpen(true)}
            onCopyReport={handleCopyReport}
            onToggleView={() => {
              setViewMode((prev) => (prev === 'structured' ? 'markdown' : 'structured'));
              // If user manually toggles, we should reset error state to allow trying structured view again
              setHasParseError(false);
            }}
            isStructuredMode={viewMode === 'structured' && !hasParseError}
            hasThinking={!!thinkingContent}
            isCopied={isCopied}
          />
          <Button variant="ghost" size="sm" onClick={() => setIsExpanded(!isExpanded)}>
            {isExpanded ? '收起' : '展开'}
          </Button>
        </div>
      </div>

      {isExpanded && (
        <div className="animate-fadeIn">
          {viewMode === 'structured' && !hasParseError ? (
            <StructuredReview content={cleanContent} onError={() => setHasParseError(true)} />
          ) : (
            <MarkdownRenderer content={cleanContent} />
          )}
        </div>
      )}

      {thinkingContent && (
        <ThinkingModal
          isOpen={isThinkingOpen}
          onClose={() => setIsThinkingOpen(false)}
          content={thinkingContent}
        />
      )}
    </Card>
  );
};
