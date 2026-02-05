import React from 'react';
import { ReviewResult } from '@/components/review/ReviewResult';
import { Header } from '@/components/layout/Header';

export const Result: React.FC = () => {
  return (
    <div className="max-w-4xl mx-auto">
      <Header title="审查结果" subtitle="以下是 AI 对您文档的审查意见" />
      <ReviewResult />
    </div>
  );
};
