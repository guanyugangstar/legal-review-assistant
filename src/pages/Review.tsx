import React from 'react';
import { ReviewProgress } from '@/components/review/ReviewProgress';
import { Header } from '@/components/layout/Header';
import { useReviewStore } from '@/stores';
import { useReviewFlow } from '@/hooks';
import { Button } from '@/components/common/Button';

export const Review: React.FC = () => {
  const { error, reset, status } = useReviewStore();
  const { cancelReview } = useReviewFlow();

  const isReviewing = ['parsing', 'searching', 'initial', 'final'].includes(status);

  return (
    <div className="max-w-2xl mx-auto">
      <Header title="文档审查中" subtitle="请稍候，AI 正在对您的文档进行专业审查" />
      <ReviewProgress />
      
      {/* 取消按钮 */}
      {isReviewing && (
        <div className="mt-6 flex justify-center">
          <Button
            variant="ghost"
            size="md"
            onClick={cancelReview}
            className="text-gray-600 hover:text-gray-800 hover:bg-gray-100"
          >
            取消审查
          </Button>
        </div>
      )}

      {/* 错误提示 */}
      {error && (
        <div className="mt-6 p-4 bg-red-50 border border-red-200 rounded-lg">
          <div className="flex items-start justify-between">
            <div className="flex-1">
              <div className="flex items-center gap-2">
                <svg
                  className="w-5 h-5 text-red-600"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                  />
                </svg>
                <h3 className="text-red-800 font-medium">
                  {error.type === 'parse' && '文档解析失败'}
                  {error.type === 'llm' && 'AI 服务错误'}
                  {error.type === 'network' && '网络连接失败'}
                  {error.type === 'unknown' && '审查出错'}
                </h3>
              </div>
              <p className="text-red-600 text-sm mt-2">{error.message}</p>
              {error.recoverable && (
                <p className="text-red-500 text-xs mt-2">
                  💡 提示：此错误可恢复，请检查后重试
                </p>
              )}
            </div>
            <Button variant="ghost" size="sm" onClick={reset} className="ml-4">
              返回首页
            </Button>
          </div>
        </div>
      )}
    </div>
  );
};
