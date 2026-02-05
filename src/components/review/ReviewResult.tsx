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
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-bold text-gray-900">{record.fileName}</h2>
          <p className="text-sm text-gray-500 mt-1">
            {formatTime(record.createdAt)} ·{' '}
            {record.reviewType === 'contract' ? '合同审查' : '政策审查'}
          </p>
        </div>
        <div className="flex gap-3">
          <Button variant="secondary" onClick={reset}>
            重新审查
          </Button>
        </div>
      </div>

      {record.initialResult && (
        <ReviewSection 
          title="初审意见" 
          content={record.initialResult} 
        />
      )}

      {record.finalResult && (
        <ReviewSection 
          title="复审意见" 
          content={record.finalResult} 
        />
      )}
    </div>
  );
};

const ReviewSection: React.FC<{ title: string; content: string }> = ({ title, content }) => {
  const [isExpanded, setIsExpanded] = useState(true);
  const [viewMode, setViewMode] = useState<'structured' | 'markdown'>('structured');
  const [isThinkingOpen, setIsThinkingOpen] = useState(false);
  const [isCopied, setIsCopied] = useState(false);

  // Extract thinking content and clean content
  const { thinkingContent, cleanContent } = useMemo(() => {
    const thinkMatch = content.match(/<think>([\s\S]*?)(?:<\/think>|$)/);
    return {
      thinkingContent: thinkMatch ? thinkMatch[1] : null,
      cleanContent: content.replace(/<think>[\s\S]*?(?:<\/think>|$)/, '').trim()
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
    <Card>
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-semibold text-gray-900">{title}</h3>
        <div className="flex items-center gap-4">
          <ReviewActions 
            onShowThinking={() => setIsThinkingOpen(true)}
            onCopyReport={handleCopyReport}
            onToggleView={() => setViewMode(prev => prev === 'structured' ? 'markdown' : 'structured')}
            isStructuredMode={viewMode === 'structured'}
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
          {viewMode === 'structured' ? (
            <StructuredReview 
              content={cleanContent} 
              onError={() => setViewMode('markdown')} 
            />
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
