import React, { useState } from 'react';
import { Button } from '@/components/common/Button';
import { Card } from '@/components/common/Card';
import { useHistoryStore, useReviewStore, useConfigStore } from '@/stores';
import { formatTime } from '@/utils';

export const Sidebar: React.FC = () => {
  const { records, deleteRecord } = useHistoryStore();
  const { currentRecord, setCurrentRecord, setStatus, reset } = useReviewStore();
  const { enableLocalSearch, setEnableLocalSearch } = useConfigStore();
  const [activeTab, setActiveTab] = useState<'history' | 'search'>('search');

  return (
    <aside className="fixed left-0 top-0 w-64 h-screen bg-surface/90 backdrop-blur-xl border-r border-white/20 shadow-xl overflow-y-auto z-50">
      <div className="p-6 border-b border-gray-100/50 bg-gradient-to-r from-white/50 to-transparent">
        <h1 className="text-xl font-heading font-bold text-primary flex items-center gap-3">
          <span className="w-8 h-8 bg-primary rounded-lg shadow-md flex items-center justify-center text-white text-lg font-serif">
            法
          </span>
          <span className="tracking-tight">法律审查助手</span>
        </h1>
        <p className="text-xs text-text-secondary mt-2 pl-11 font-medium tracking-wide opacity-80">
          智能文档风险审查系统
        </p>
      </div>

      <div className="flex border-b border-gray-100/50 bg-white/30">
        <button
          className={`flex-1 py-4 text-sm font-semibold transition-all duration-200 relative ${
            activeTab === 'search'
              ? 'text-primary bg-white/40'
              : 'text-text-secondary hover:text-text-primary hover:bg-white/60'
          }`}
          onClick={() => setActiveTab('search')}
        >
          搜索结果
          {activeTab === 'search' && (
            <div className="absolute bottom-0 left-0 w-full h-0.5 bg-primary shadow-[0_-1px_4px_rgba(30,58,138,0.5)]" />
          )}
        </button>
        <button
          className={`flex-1 py-4 text-sm font-semibold transition-all duration-200 relative ${
            activeTab === 'history'
              ? 'text-primary bg-white/40'
              : 'text-text-secondary hover:text-text-primary hover:bg-white/60'
          }`}
          onClick={() => setActiveTab('history')}
        >
          审查历史
          {activeTab === 'history' && (
            <div className="absolute bottom-0 left-0 w-full h-0.5 bg-primary shadow-[0_-1px_4px_rgba(30,58,138,0.5)]" />
          )}
        </button>
      </div>

      <div className="p-4">
        {activeTab === 'history' ? (
          <>
            <h2 className="text-xs font-bold text-text-muted uppercase tracking-wider mb-4 px-2">
              最近记录
            </h2>
            {records.length === 0 ? (
              <div className="text-center py-8">
                <div className="w-12 h-12 bg-gray-50 rounded-full mx-auto flex items-center justify-center mb-3">
                  <svg
                    className="w-6 h-6 text-gray-300"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={1.5}
                      d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"
                    />
                  </svg>
                </div>
                <p className="text-sm text-text-muted">暂无历史记录</p>
              </div>
            ) : (
              <div className="space-y-3">
                {records.slice(0, 10).map((record) => (
                  <div
                    key={record.id}
                    className="cursor-pointer group"
                    onClick={() => {
                      setCurrentRecord(record);
                      setStatus('completed');
                    }}
                  >
                    <Card
                      padding="sm"
                      className={`transition-all duration-200 hover:shadow-md border-transparent ${
                        currentRecord?.id === record.id
                          ? 'ring-1 ring-primary/30 bg-primary/5 shadow-sm'
                          : 'hover:bg-white hover:-translate-y-0.5'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0 flex-1">
                          <div
                            className={`text-sm font-medium truncate ${
                              currentRecord?.id === record.id ? 'text-primary' : 'text-text-primary'
                            }`}
                          >
                            {record.fileName}
                          </div>
                          <div className="flex items-center gap-2 mt-1.5">
                            <span
                              className={`text-[10px] px-1.5 py-0.5 rounded-full ${
                                record.reviewType === 'contract'
                                  ? 'bg-blue-50 text-blue-600'
                                  : 'bg-amber-50 text-amber-600'
                              }`}
                            >
                              {record.reviewType === 'contract' ? '合同' : '政策'}
                            </span>
                            <span className="text-xs text-text-muted">
                              {formatTime(record.createdAt)}
                            </span>
                          </div>
                        </div>
                        <Button
                          variant="ghost"
                          size="sm"
                          className="opacity-0 group-hover:opacity-100 transition-opacity text-red-500 hover:text-red-600 hover:bg-red-50 p-1 h-auto"
                          onClick={(event) => {
                            event.stopPropagation();
                            deleteRecord(record.id);
                            if (currentRecord?.id === record.id) {
                              reset();
                            }
                          }}
                        >
                          <svg
                            className="w-4 h-4"
                            fill="none"
                            viewBox="0 0 24 24"
                            stroke="currentColor"
                          >
                            <path
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              strokeWidth={1.5}
                              d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
                            />
                          </svg>
                        </Button>
                      </div>
                    </Card>
                  </div>
                ))}
              </div>
            )}
          </>
        ) : (
          <div className="text-center py-8 text-text-muted">
            <div className="mb-8 pb-6 border-b border-gray-100">
              <div className="flex items-center justify-start px-2">
                <input
                  id="local-search-sidebar"
                  type="checkbox"
                  checked={enableLocalSearch}
                  onChange={(e) => setEnableLocalSearch(e.target.checked)}
                  className="h-4 w-4 text-primary focus:ring-primary border-gray-300 rounded cursor-pointer"
                />
                <label
                  htmlFor="local-search-sidebar"
                  className="ml-2 block text-sm text-text-primary cursor-pointer select-none"
                >
                  启用本地资料库
                </label>
              </div>
            </div>

            <div className="w-16 h-16 bg-gray-50 rounded-full mx-auto flex items-center justify-center mb-4">
              <svg
                className="w-8 h-8 text-gray-300"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={1.5}
                  d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
                />
              </svg>
            </div>
            <p className="text-sm font-medium">本地资料搜索</p>
            <p className="text-xs mt-1 text-gray-400">即将上线 (v2)</p>
          </div>
        )}
      </div>
    </aside>
  );
};
