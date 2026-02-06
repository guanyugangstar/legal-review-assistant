import React, { useEffect, useRef } from 'react';
import { Progress } from '@/components/common/Progress';
import { Card } from '@/components/common/Card';
import { useReviewStore } from '@/stores';
import { useAutoSearchStore } from '@/stores/autoSearchStore';

export const ReviewProgress: React.FC = () => {
  const { status, streamingContent } = useReviewStore();
  const { status: searchStatus, logs: searchLogs, currentTopic } = useAutoSearchStore();
  const contentRef = useRef<HTMLDivElement>(null);
  const searchLogRef = useRef<HTMLDivElement>(null);

  const steps = [
    { key: 'parsing', label: '文档解析中...' },
    { key: 'searching', label: '智能搜索补充资料...' },
    { key: 'initial', label: '初审中...' },
    { key: 'final', label: '复审中...' },
  ];

  // 计算当前步骤索引
  // searching 状态不在 reviewStore 的标准流程中，这里需要特殊处理
  let currentStepIndex = -1;
  if (status === 'parsing') currentStepIndex = 0;
  else if (status === 'searching') currentStepIndex = 1;
  else if (status === 'initial') currentStepIndex = 2;
  else if (status === 'final') currentStepIndex = 3;
  else if (status === 'completed') currentStepIndex = 4;

  // 自动滚动到底部
  useEffect(() => {
    if (contentRef.current) {
      contentRef.current.scrollTop = contentRef.current.scrollHeight;
    }
  }, [streamingContent]);

  // 搜索日志滚动
  useEffect(() => {
    if (searchLogRef.current) {
      searchLogRef.current.scrollTop = searchLogRef.current.scrollHeight;
    }
  }, [searchLogs]);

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
            <div className="flex-1">
              <span
                className={`text-base transition-colors duration-300 block ${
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
              
              {/* 搜索状态下的额外信息 */}
              {index === 1 && status === 'searching' && (
                <div className="text-xs text-primary/80 mt-1 animate-pulse">
                   {searchStatus === 'analyzing' && '正在分析文档知识空白...'}
                   {searchStatus === 'searching' && `正在检索：${currentTopic || '相关法规'}...`}
                   {searchStatus === 'synthesizing' && '正在生成补充报告...'}
                </div>
              )}
            </div>
          </div>
        ))}
      </div>

      {status !== 'idle' && status !== 'error' && (
        <div className="mt-8">
          <Progress
            value={status === 'completed' ? 4 : currentStepIndex + 1}
            max={4}
            color="blue"
            showValue={false}
          />
        </div>
      )}

      {/* 搜索日志显示区域 */}
      {status === 'searching' && searchLogs.length > 0 && (
        <div
          ref={searchLogRef}
          className="mt-8 p-4 bg-gray-50 rounded-xl max-h-60 overflow-y-auto shadow-inner custom-scrollbar border border-gray-100"
        >
          <h3 className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-3">智能搜索日志</h3>
          <div className="space-y-2">
            {searchLogs.map((log, idx) => (
              <div key={idx} className="text-xs flex gap-2">
                <span className="text-gray-400 font-mono flex-shrink-0">
                  [{new Date(log.timestamp).toLocaleTimeString([], { hour12: false, hour: '2-digit', minute: '2-digit', second: '2-digit' })}]
                </span>
                <span className={`font-medium ${
                  log.step === '错误' ? 'text-red-600' :
                  log.step === '搜索' ? 'text-blue-600' :
                  log.step === '评估' ? 'text-amber-600' :
                  'text-gray-600'
                }`}>
                  [{log.step}]
                </span>
                <span className="text-gray-700">{log.content}</span>
              </div>
            ))}
          </div>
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
