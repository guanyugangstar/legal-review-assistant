import React from 'react';
import { useHistoryStore } from '@/stores';
import { formatTime } from '@/utils';
import { Card } from '@/components/common/Card';

export const Sidebar: React.FC = () => {
  const { records } = useHistoryStore();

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
          <p className="text-sm text-gray-400 text-center py-4">
            暂无历史记录
          </p>
        ) : (
          <div className="space-y-2">
            {records.slice(0, 10).map((record) => (
              <Card key={record.id} padding="sm" className="cursor-pointer hover:bg-gray-50 transition-colors">
                <div className="text-sm font-medium text-gray-900 truncate">
                  {record.fileName}
                </div>
                <div className="text-xs text-gray-500 mt-1">
                  {record.reviewType === 'contract' ? '合同审查' : '政策审查'}
                </div>
                <div className="text-xs text-gray-400 mt-1">
                  {formatTime(record.createdAt)}
                </div>
              </Card>
            ))}
          </div>
        )}
      </div>
    </aside>
  );
};
