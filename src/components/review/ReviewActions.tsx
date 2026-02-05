import React from 'react';

interface ReviewActionsProps {
  onShowThinking: () => void;
  onCopyReport: () => void;
  onToggleView: () => void;
  isStructuredMode: boolean;
  hasThinking: boolean;
  isCopied: boolean;
}

export const ReviewActions: React.FC<ReviewActionsProps> = ({
  onShowThinking,
  onCopyReport,
  onToggleView,
  isStructuredMode,
  hasThinking,
  isCopied,
}) => {
  return (
    <div className="flex items-center gap-2">
      {hasThinking && (
        <button
          onClick={onShowThinking}
          className="p-2 text-primary hover:bg-primary/5 rounded-lg transition-colors title-tip"
          title="查看深度思考过程"
        >
          <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3M3.343 15.657l-.707.707m16.514 0l.707.707M6 12a6 6 0 1112 0 6 6 0 01-12 0z"
            />
          </svg>
        </button>
      )}

      <button
        onClick={onCopyReport}
        className={`p-2 rounded-lg transition-colors title-tip flex items-center gap-1 ${
          isCopied
            ? 'text-green-600 bg-green-50'
            : 'text-text-secondary hover:bg-gray-50 hover:text-text-primary'
        }`}
        title="复制审查报告"
      >
        {isCopied ? (
          <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
          </svg>
        ) : (
          <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M8 5H6a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2v-1M8 5a2 2 0 002 2h2a2 2 0 002-2M8 5a2 2 0 012-2h2a2 2 0 012 2m0 0h2a2 2 0 012 2v3m2 4H10m0 0l3-3m-3 3l3 3"
            />
          </svg>
        )}
      </button>

      <button
        onClick={onToggleView}
        className="p-2 text-text-secondary hover:bg-gray-50 hover:text-text-primary rounded-lg transition-colors title-tip"
        title={isStructuredMode ? '切换至源码视图' : '切换至结构化视图'}
      >
        {isStructuredMode ? (
          <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M10 20l4-16m4 4l4 4-4 4M6 16l-4-4 4-4"
            />
          </svg>
        ) : (
          <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z"
            />
          </svg>
        )}
      </button>
    </div>
  );
};
