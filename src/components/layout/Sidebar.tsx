import React, { useState, useEffect, useRef } from 'react';
import { Button } from '@/components/common/Button';
import { Card } from '@/components/common/Card';
import { useHistoryStore, useReviewStore, useConfigStore } from '@/stores';
import { useAutoSearchStore } from '@/stores/autoSearchStore';
import { formatTime } from '@/utils';
import { retrieveKnowledge, getDifyErrorMessage } from '@/services/difyService';

export const Sidebar: React.FC = () => {
  const { records, deleteRecord } = useHistoryStore();
  const {
    currentRecord,
    setCurrentRecord,
    setStatus,
    reset,
    setKnowledgeContext,
    setIsSearching,
    isSearching,
    setError,
    searchResults,
    setSearchResults,
  } = useReviewStore();
  const {
    enableLocalSearch,
    setEnableLocalSearch,
    enableManualSearch,
    setEnableManualSearch,
    enableAutoSearch,
    setEnableAutoSearch,
    searchKeywords,
    setSearchKeywords,
  } = useConfigStore();
  const [activeTab, setActiveTab] = useState<'history' | 'search'>('search');

  // 自动搜索状态和日志
  const {
    status: autoSearchStatus,
    logs: autoSearchLogs,
    report: autoSearchReport,
    currentTopic: autoSearchCurrentTopic,
  } = useAutoSearchStore();
  const autoSearchLogRef = useRef<HTMLDivElement>(null);

  // 自动搜索日志滚动
  useEffect(() => {
    if (autoSearchLogRef.current) {
      autoSearchLogRef.current.scrollTop = autoSearchLogRef.current.scrollHeight;
    }
  }, [autoSearchLogs]);

  const handleSearch = async () => {
    if (!searchKeywords.trim()) return;

    setIsSearching(true);
    setSearchResults(null);
    setKnowledgeContext(null);

    try {
      const datasetId = import.meta.env.VITE_DIFY_DATASET_ID;
      if (!datasetId) {
        throw new Error('未配置知识库 ID (VITE_DIFY_DATASET_ID)');
      }

      const response = await retrieveKnowledge(searchKeywords, datasetId);

      const context = response.records
        .map((r) => `[相关条目] (匹配度: ${(r.score * 100).toFixed(1)}%)\n${r.segment.content}`)
        .join('\n\n');

      setKnowledgeContext(context);
      setSearchResults(response.records);
    } catch (err) {
      console.error('Search failed:', err);
      setError({
        type: 'network',
        message: getDifyErrorMessage(err),
        recoverable: true,
      });
    } finally {
      setIsSearching(false);
    }
  };

  const handleClearSearch = () => {
    setSearchKeywords('');
    setSearchResults(null);
    setKnowledgeContext(null);
    setEnableManualSearch(false);
    setEnableAutoSearch(false);
    setEnableLocalSearch(false);
  };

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
          <div className="text-text-muted">
            <div className="mb-6 pb-6 border-b border-gray-100 space-y-4">
              <div className="flex items-center justify-start px-1">
                <input
                  id="local-search-sidebar"
                  type="checkbox"
                  checked={enableLocalSearch}
                  onChange={(e) => setEnableLocalSearch(e.target.checked)}
                  className="h-4 w-4 text-primary focus:ring-primary border-gray-300 rounded cursor-pointer"
                />
                <label
                  htmlFor="local-search-sidebar"
                  className="ml-2 block text-sm font-medium text-text-primary cursor-pointer select-none"
                >
                  启用本地资料库
                </label>
              </div>

              {enableLocalSearch && (
                <div className="pl-6 space-y-3 animate-in fade-in slide-in-from-top-2 duration-200">
                  {/* 手动搜索复选框 */}
                  <div className="flex items-center justify-start">
                    <input
                      id="manual-search-sidebar"
                      type="checkbox"
                      checked={enableManualSearch}
                      onChange={(e) => setEnableManualSearch(e.target.checked)}
                      className="h-4 w-4 text-primary focus:ring-primary border-gray-300 rounded cursor-pointer"
                    />
                    <label
                      htmlFor="manual-search-sidebar"
                      className="ml-2 block text-sm text-text-secondary cursor-pointer select-none"
                    >
                      手动搜索
                    </label>
                  </div>

                  {/* 自动搜索复选框 */}
                  <div className="flex items-center justify-start">
                    <input
                      id="auto-search-sidebar"
                      type="checkbox"
                      checked={enableAutoSearch}
                      onChange={(e) => setEnableAutoSearch(e.target.checked)}
                      className="h-4 w-4 text-primary focus:ring-primary border-gray-300 rounded cursor-pointer"
                    />
                    <label
                      htmlFor="auto-search-sidebar"
                      className="ml-2 block text-sm text-text-secondary cursor-pointer select-none"
                    >
                      自动搜索
                    </label>
                  </div>

                  {/* 手动搜索输入框 */}
                  {enableManualSearch && (
                    <div className="space-y-3 animate-in fade-in slide-in-from-top-2 duration-200">
                      <input
                        type="text"
                        value={searchKeywords}
                        onChange={(e) => setSearchKeywords(e.target.value)}
                        placeholder="输入搜索关键词..."
                        className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all"
                      />
                      <div className="flex gap-2">
                        <Button
                          variant="primary"
                          size="sm"
                          className="flex-1"
                          disabled={!searchKeywords.trim() || isSearching}
                          onClick={handleSearch}
                        >
                          {isSearching ? '搜索中...' : '开始搜索'}
                        </Button>
                        {(searchResults !== null || searchKeywords.trim()) && (
                          <Button
                            variant="secondary"
                            size="sm"
                            className="px-3"
                            onClick={handleClearSearch}
                            title="清空搜索"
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
                                strokeWidth={2}
                                d="M6 18L18 6M6 6l12 12"
                              />
                            </svg>
                          </Button>
                        )}
                      </div>
                    </div>
                  )}

                  {/* 自动搜索提示 */}
                  {enableAutoSearch && (
                    <div className="p-3 bg-blue-50 rounded-lg text-xs text-blue-700 leading-relaxed animate-in fade-in slide-in-from-top-2 duration-200">
                      启用后，系统将作为“法律审查补充资料专家”，自动分析文档并从本地资料库中检索相关法规政策，生成补充报告辅助审查。
                    </div>
                  )}
                </div>
              )}
            </div>

            {!enableLocalSearch ? (
              <div className="text-center py-8">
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
                <p className="text-sm font-medium">请先启用本地资料库</p>
              </div>
            ) : searchResults !== null ? (
              <div className="animate-in fade-in zoom-in-95 duration-200">
                <div className="flex items-center gap-2 mb-3 text-sm text-text-primary">
                  <span className="w-2 h-2 rounded-full bg-green-500"></span>
                  搜索完成，共找到 {searchResults.length} 条相关内容
                </div>
                <p className="text-xs text-text-secondary leading-relaxed mb-4">
                  相关资料已注入上下文，将在审查时自动参考。
                </p>
                <div className="space-y-3">
                  {searchResults.map((result) => (
                    <div
                      key={result.segment.id}
                      className="p-3 bg-gray-50 rounded-lg border border-gray-100 hover:border-primary/20 hover:bg-white hover:shadow-sm transition-all duration-200"
                    >
                      <div className="flex justify-between items-center mb-1.5">
                        <span className="text-[10px] font-medium text-primary bg-primary/5 px-1.5 py-0.5 rounded">
                          匹配度: {(result.score * 100).toFixed(0)}%
                        </span>
                        {result.segment.document?.name && (
                          <span
                            className="text-[10px] text-text-muted truncate max-w-[120px]"
                            title={result.segment.document.name}
                          >
                            {result.segment.document.name}
                          </span>
                        )}
                      </div>
                      <p
                        className="text-xs text-text-secondary leading-relaxed line-clamp-3"
                        title={result.segment.content}
                      >
                        {result.segment.content}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            ) : enableAutoSearch && autoSearchStatus !== 'idle' ? (
              // 自动搜索过程和报告显示
              <div className="space-y-4">
                {/* 搜索状态指示 */}
                <div className="flex items-center gap-2 text-sm text-text-primary">
                  <span
                    className={`w-2 h-2 rounded-full ${autoSearchStatus === 'completed' ? 'bg-green-500' : autoSearchStatus === 'failed' ? 'bg-red-500' : 'bg-blue-500 animate-pulse'}`}
                  ></span>
                  <span>
                    {autoSearchStatus === 'analyzing' && '正在分析文档...'}
                    {autoSearchStatus === 'searching' &&
                      `正在检索: ${autoSearchCurrentTopic || '相关法规'}...`}
                    {autoSearchStatus === 'synthesizing' && '正在生成报告...'}
                    {autoSearchStatus === 'completed' && '智能搜索完成'}
                    {autoSearchStatus === 'failed' && '搜索失败'}
                  </span>
                </div>

                {/* 搜索日志 */}
                {autoSearchLogs.length > 0 && (
                  <div
                    ref={autoSearchLogRef}
                    className="p-3 bg-gray-50 rounded-lg max-h-48 overflow-y-auto shadow-inner custom-scrollbar border border-gray-100"
                  >
                    <h3 className="text-[10px] font-bold text-gray-500 uppercase tracking-wider mb-2">
                      搜索日志
                    </h3>
                    <div className="space-y-1.5">
                      {autoSearchLogs.map((log, idx) => (
                        <div key={idx} className="text-[10px] flex gap-1.5">
                          <span className="text-gray-400 font-mono flex-shrink-0">
                            [
                            {new Date(log.timestamp).toLocaleTimeString([], {
                              hour12: false,
                              hour: '2-digit',
                              minute: '2-digit',
                              second: '2-digit',
                            })}
                            ]
                          </span>
                          <span
                            className={`font-medium ${
                              log.step === '错误'
                                ? 'text-red-600'
                                : log.step === '搜索'
                                  ? 'text-blue-600'
                                  : log.step === '评估'
                                    ? 'text-amber-600'
                                    : 'text-gray-600'
                            }`}
                          >
                            [{log.step}]
                          </span>
                          <span className="text-gray-700">{log.content}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* 搜索报告 */}
                {autoSearchReport && (
                  <div className="p-3 bg-blue-50 rounded-lg border border-blue-100 animate-in fade-in slide-in-from-bottom-2 duration-300">
                    <h3 className="text-xs font-semibold text-blue-800 mb-2 flex items-center gap-2">
                      <svg
                        className="w-4 h-4"
                        fill="none"
                        viewBox="0 0 24 24"
                        stroke="currentColor"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
                        />
                      </svg>
                      智能搜索补充报告
                    </h3>
                    <div className="text-xs text-blue-900 leading-relaxed whitespace-pre-wrap">
                      {autoSearchReport}
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <div className="text-center py-8 opacity-60">
                <p className="text-xs">
                  {enableManualSearch ? '请输入关键词开始搜索' : '自动搜索功能开发中...'}
                </p>
              </div>
            )}
          </div>
        )}
      </div>
    </aside>
  );
};
