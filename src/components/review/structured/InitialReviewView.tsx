import React, { useState } from 'react';
import { InitialReviewData, ReviewIssue } from '@/utils/resultParser';
import { Card } from '@/components/common/Card';

interface InitialReviewViewProps {
  data: InitialReviewData;
}

export const InitialReviewView: React.FC<InitialReviewViewProps> = ({ data }) => {
  const [isRisksExpanded, setIsRisksExpanded] = useState(false);

  return (
    <div className="space-y-6">
      {/* Summary Card */}
      <Card title="审查摘要" className="border-l-4 border-l-blue-500">
        <p className="text-gray-700 leading-relaxed whitespace-pre-wrap">{data.summary}</p>
      </Card>

      {/* Issues List - Collapsible Card */}
      <div className="bg-surface/80 backdrop-blur-sm rounded-xl shadow-glass border border-white/50">
        <div
          className="px-6 py-4 border-b border-gray-100 flex items-center justify-between cursor-pointer hover:bg-gray-50/50 transition-colors rounded-t-xl"
          onClick={() => setIsRisksExpanded(!isRisksExpanded)}
        >
          <h3 className="text-lg font-heading font-semibold text-text-primary flex items-center gap-2">
            <span>🚨</span> 关键风险点 ({data.issues.length})
          </h3>
          <button className="text-gray-400 hover:text-gray-600 transition-colors">
            <svg
              className={`w-5 h-5 transition-transform duration-200 ${isRisksExpanded ? 'rotate-180' : ''}`}
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M19 9l-7 7-7-7"
              />
            </svg>
          </button>
        </div>

        {isRisksExpanded && (
          <div className="p-4 space-y-4 animate-fadeIn">
            {data.issues.map((issue) => (
              <IssueItem key={issue.id} issue={issue} suggestions={data.suggestions} />
            ))}

            {data.issues.length === 0 && (
              <div className="text-center py-8 text-gray-500 bg-gray-50 rounded-lg border border-dashed border-gray-300">
                未发现明显的高风险问题
              </div>
            )}
          </div>
        )}
      </div>

      {/* General Suggestions */}
      {data.suggestions.some((s) => !s.relatedIssueId) && (
        <div className="space-y-4 pt-4">
          <h3 className="text-lg font-bold text-gray-900 flex items-center gap-2">
            <span>💡</span> 其他建议
          </h3>
          {data.suggestions
            .filter((s) => !s.relatedIssueId)
            .map((suggestion) => (
              <Card key={suggestion.id} padding="md" className="bg-blue-50/30 border-blue-100">
                <h4 className="font-semibold text-blue-900 mb-2">{suggestion.title}</h4>
                <p className="text-gray-700 text-sm mb-2">{suggestion.content}</p>
                {suggestion.example && (
                  <div className="mt-2 p-3 bg-white rounded border border-blue-100 text-sm text-gray-600 font-mono">
                    {suggestion.example}
                  </div>
                )}
              </Card>
            ))}
        </div>
      )}
    </div>
  );
};

const IssueItem: React.FC<{
  issue: ReviewIssue;
  suggestions: InitialReviewData['suggestions'];
}> = ({ issue, suggestions }) => {
  const [isExpanded, setIsExpanded] = useState(false);
  const relatedSuggestion = suggestions.find((s) => s.relatedIssueId === issue.id);

  const severityStyles = {
    high: {
      border: 'border-l-red-500',
      bg: 'bg-red-50',
      text: 'text-red-700',
      badge: 'bg-red-100 text-red-800',
    },
    medium: {
      border: 'border-l-yellow-500',
      bg: 'bg-yellow-50',
      text: 'text-yellow-700',
      badge: 'bg-yellow-100 text-yellow-800',
    },
    low: {
      border: 'border-l-blue-500',
      bg: 'bg-blue-50',
      text: 'text-blue-700',
      badge: 'bg-blue-100 text-blue-800',
    },
  };

  const style = severityStyles[issue.severity] || severityStyles.low;

  return (
    <div
      className={`bg-white rounded-lg shadow-sm border border-gray-200 border-l-4 ${style.border} transition-all duration-200`}
    >
      <div
        className="p-4 cursor-pointer hover:bg-gray-50 flex items-start gap-4"
        onClick={() => setIsExpanded(!isExpanded)}
      >
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-3 mb-1">
            <span
              className={`px-2 py-0.5 rounded text-xs font-medium uppercase tracking-wide ${style.badge}`}
            >
              {issue.severity === 'high'
                ? '高风险'
                : issue.severity === 'medium'
                  ? '中风险'
                  : '低风险'}
            </span>
            <h4 className="text-base font-semibold text-gray-900 truncate">{issue.title}</h4>
          </div>
          <p className="text-sm text-gray-500 line-clamp-2">{issue.description}</p>
        </div>

        <button className="mt-1 text-gray-400 hover:text-gray-600">
          <svg
            className={`w-5 h-5 transition-transform ${isExpanded ? 'rotate-180' : ''}`}
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
          </svg>
        </button>
      </div>

      {isExpanded && (
        <div className="px-4 pb-4 pt-0 space-y-4 animate-fadeIn">
          <div className="pt-4 border-t border-gray-100 grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <span className="text-xs font-medium text-gray-500 uppercase tracking-wider">
                条款位置
              </span>
              <p className="mt-1 text-sm text-gray-900 font-medium">{issue.location || '未指定'}</p>
            </div>
            <div>
              <span className="text-xs font-medium text-gray-500 uppercase tracking-wider">
                违规类别
              </span>
              <p className="mt-1 text-sm text-gray-900">{issue.category || '通用合规'}</p>
            </div>
          </div>

          <div>
            <span className="text-xs font-medium text-gray-500 uppercase tracking-wider">
              法律依据
            </span>
            <p className="mt-1 text-sm text-gray-700 bg-gray-50 p-3 rounded-md italic border border-gray-100">
              {issue.legalBasis}
            </p>
          </div>

          {relatedSuggestion && (
            <div className="bg-green-50/50 rounded-lg border border-green-100 p-4">
              <h5 className="text-sm font-semibold text-green-800 flex items-center gap-2 mb-2">
                <span>🛠️</span> 修改建议
              </h5>
              <p className="text-sm text-gray-800 mb-3">{relatedSuggestion.content}</p>
              {relatedSuggestion.example && (
                <div className="text-xs font-mono bg-white p-2 rounded border border-green-100 text-gray-600">
                  <span className="select-none text-green-600 font-bold mr-2">EXAMPLE:</span>
                  {relatedSuggestion.example}
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
};
