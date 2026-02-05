import React from 'react';
import { ReviewProgress } from '@/components/review/ReviewProgress';
import { Header } from '@/components/layout/Header';
import { useReviewStore } from '@/stores';
import { Button } from '@/components/common/Button';

export const Review: React.FC = () => {
  const { error, reset } = useReviewStore();

  return (
    <div className="max-w-2xl mx-auto">
      <Header
        title="文档审查中"
        subtitle="请稍候，AI 正在对您的文档进行专业审查"
      />
      <ReviewProgress />
      {error && (
        <div className="mt-6 p-4 bg-red-50 border border-red-200 rounded-lg">
          <div className="flex items-start justify-between">
            <div>
              <h3 className="text-red-800 font-medium">审查出错</h3>
              <p className="text-red-600 text-sm mt-1">{error.message}</p>
            </div>
            <Button variant="ghost" size="sm" onClick={reset}>
              返回
            </Button>
          </div>
        </div>
      )}
    </div>
  );
};
