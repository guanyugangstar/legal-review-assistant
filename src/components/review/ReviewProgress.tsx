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
      <h2 className="text-lg font-semibold text-gray-900 mb-4">审查进度</h2>

      <div className="space-y-4">
        {steps.map((step, index) => (
          <div key={step.key} className="flex items-center gap-4">
            <div
              className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium ${
                status === 'completed'
                  ? 'bg-green-100 text-green-700'
                  : index < currentStepIndex
                    ? 'bg-green-100 text-green-700'
                    : index === currentStepIndex
                      ? 'bg-blue-100 text-blue-700'
                      : 'bg-gray-100 text-gray-400'
              }`}
            >
              {status === 'completed' || index < currentStepIndex ? '✓' : index + 1}
            </div>
            <span
              className={
                status === 'completed' || index < currentStepIndex
                  ? 'text-gray-900 font-medium'
                  : index === currentStepIndex
                    ? 'text-blue-600 font-medium'
                    : 'text-gray-400'
              }
            >
              {(status === 'completed' || index < currentStepIndex) 
                ? step.label.replace('中...', '已完成') 
                : step.label}
            </span>
          </div>
        ))}
      </div>

      {status !== 'idle' && status !== 'error' && (
        <div className="mt-6">
          <Progress
            value={status === 'completed' ? 3 : currentStepIndex + 1}
            max={3}
            color="blue"
            showValue={false}
          />
        </div>
      )}

      {streamingContent && (
        <div ref={contentRef} className="mt-6 p-4 bg-gray-50 rounded-lg max-h-64 overflow-y-auto">
          <p className="text-sm text-gray-600 whitespace-pre-wrap font-mono leading-relaxed">
            {streamingContent}
          </p>
        </div>
      )}
    </Card>
  );
};
