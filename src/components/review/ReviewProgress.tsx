import React, { useEffect, useRef } from 'react';
import { Progress } from '@/components/common/Progress';
import { Card } from '@/components/common/Card';
import { useReviewStore } from '@/stores';

export const ReviewProgress: React.FC = () => {
  const { status, streamingContent } = useReviewStore();
  const contentRef = useRef<HTMLDivElement>(null);

  const steps = [
    { key: 'parsing', label: '文档解析中...' },
    { key: 'initial', label: '初审中...' },
    { key: 'final', label: '复审中...' },
  ];

  const currentStepIndex = steps.findIndex((s) => s.key === status);

  // 自动滚动到底部
  useEffect(() => {
    if (contentRef.current) {
      contentRef.current.scrollTop = contentRef.current.scrollHeight;
    }
  }, [streamingContent]);

  return (
    <Card>
      <h2 className="text-xl font-heading font-semibold text-text-primary mb-6">审查进度</h2>

      <div className="space-y-6">
        {steps.map((step, index) => (
          <div key={step.key} className="flex items-center gap-4">
            <div
              className={`w-10 h-10 rounded-full flex items-center justify-center text-sm font-medium transition-colors duration-300 ${
                status === 'completed'
                  ? 'bg-green-100 text-green-700'
                  : index < currentStepIndex
                    ? 'bg-green-100 text-green-700'
                    : index === currentStepIndex
                      ? 'bg-primary/10 text-primary ring-2 ring-primary/20'
                      : 'bg-gray-100 text-gray-400'
              }`}
            >
              {status === 'completed' || index < currentStepIndex ? (
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M5 13l4 4L19 7"
                  />
                </svg>
              ) : (
                index + 1
              )}
            </div>
            <span
              className={`text-base transition-colors duration-300 ${
                status === 'completed' || index < currentStepIndex
                  ? 'text-text-primary font-medium'
                  : index === currentStepIndex
                    ? 'text-primary font-bold'
                    : 'text-text-muted'
              }`}
            >
              {status === 'completed' || index < currentStepIndex
                ? step.label.replace('中...', '已完成')
                : step.label}
            </span>
          </div>
        ))}
      </div>

      {status !== 'idle' && status !== 'error' && (
        <div className="mt-8">
          <Progress
            value={status === 'completed' ? 3 : currentStepIndex + 1}
            max={3}
            color="blue"
            showValue={false}
          />
        </div>
      )}

      {streamingContent && (
        <div
          ref={contentRef}
          className="mt-8 p-6 bg-gray-900 rounded-xl max-h-80 overflow-y-auto shadow-inner custom-scrollbar"
        >
          <p className="text-sm text-gray-300 whitespace-pre-wrap font-mono leading-relaxed">
            {streamingContent}
          </p>
        </div>
      )}
    </Card>
  );
};
