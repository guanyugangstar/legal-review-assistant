import React, { useState } from 'react';
import { Card } from '@/components/common/Card';
import { Button } from '@/components/common/Button';
import { MarkdownRenderer } from './MarkdownRenderer';
import { useReviewStore, useHistoryStore } from '@/stores';
import { formatTime } from '@/utils';

export const ReviewResult: React.FC = () => {
  const { currentRecord, reset } = useReviewStore();
  const { getRecord } = useHistoryStore();
  const [showInitial, setShowInitial] = useState(true);
  const [showFinal, setShowFinal] = useState(true);

  if (!currentRecord) return null;

  const record = getRecord(currentRecord.id);
  if (!record) return null;

  const handleCopyResult = () => {
    const text = `## ${record.fileName}\n\n### 初审结果\n${record.initialResult}\n\n### 复审结果\n${record.finalResult}`;
    navigator.clipboard.writeText(text);
    alert('已复制到剪贴板');
  };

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
          <Button onClick={handleCopyResult}>复制结果</Button>
        </div>
      </div>

      {record.initialResult && (
        <Card>
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-gray-900">初审意见</h3>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setShowInitial(!showInitial)}
            >
              {showInitial ? '收起' : '展开'}
            </Button>
          </div>
          {showInitial && <MarkdownRenderer content={record.initialResult} />}
        </Card>
      )}

      {record.finalResult && (
        <Card>
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-gray-900">复审意见</h3>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setShowFinal(!showFinal)}
            >
              {showFinal ? '收起' : '展开'}
            </Button>
          </div>
          {showFinal && <MarkdownRenderer content={record.finalResult} />}
        </Card>
      )}
    </div>
  );
};
