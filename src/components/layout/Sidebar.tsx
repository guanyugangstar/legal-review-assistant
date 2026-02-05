import React from 'react';
import { Button } from '@/components/common/Button';
import { Card } from '@/components/common/Card';
import { useHistoryStore, useReviewStore } from '@/stores';
import { formatTime } from '@/utils';

export const Sidebar: React.FC = () => {
  const { records, deleteRecord } = useHistoryStore();
  const { currentRecord, setCurrentRecord, setStatus, reset } = useReviewStore();

  return (
    <aside className="fixed left-0 top-0 w-64 h-screen bg-white border-r border-gray-200 overflow-y-auto">
      <div className="p-4 border-b border-gray-200">
        <h1 className="text-lg font-bold text-gray-900">法律审查助手</h1>
        <p className="text-sm text-gray-500 mt-1">智能文档审查系统</p>
      </div>

      <div className="p-4">
        <h2 className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-3">
          审查历史
        </h2>

        {records.length === 0 ? (
          <p className="text-sm text-gray-400 text-center py-4">暂无历史记录</p>
        ) : (
          <div className="space-y-2">
            {records.slice(0, 10).map((record) => (
              <div
                key={record.id}
                className="cursor-pointer"
                onClick={() => {
                  setCurrentRecord(record);
                  setStatus('completed');
                }}
              >
                <Card
                  padding="sm"
                  className={`transition-colors hover:bg-gray-50 ${
                    currentRecord?.id === record.id ? 'ring-2 ring-blue-500 bg-blue-50' : ''
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <div className="text-sm font-medium text-gray-900 truncate">
                        {record.fileName}
                      </div>
                      <div className="text-xs text-gray-500 mt-1">
                        {record.reviewType === 'contract' ? '合同审查' : '政策审查'}
                      </div>
                      <div className="text-xs text-gray-400 mt-1">
                        {formatTime(record.createdAt)}
                      </div>
                    </div>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={(event) => {
                        event.stopPropagation();
                        deleteRecord(record.id);
                        if (currentRecord?.id === record.id) {
                          reset();
                        }
                      }}
                    >
                      删除
                    </Button>
                  </div>
                </Card>
              </div>
            ))}
          </div>
        )}
      </div>
    </aside>
  );
};
