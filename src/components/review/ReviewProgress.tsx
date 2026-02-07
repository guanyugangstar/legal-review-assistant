import React, { useEffect, useMemo, useRef } from 'react';
import { Progress } from '@/components/common/Progress';
import { Card } from '@/components/common/Card';
import { useReviewStore, useConfigStore } from '@/stores';
import { useAutoSearchStore } from '@/stores/autoSearchStore';

export const ReviewProgress: React.FC = () => {
  const { status, getStreamingContent } = useReviewStore();
  const { status: searchStatus, currentTopic } = useAutoSearchStore();
  const { enableAutoSearch } = useConfigStore();
  const contentRef = useRef<HTMLDivElement>(null);

  // 获取流式内容
  const streamingContent = getStreamingContent();

  // 根据是否开启自动搜索，动态生成步骤列表
  const steps = useMemo(() => {
    const baseSteps = [
      { key: 'parsing', label: '文档解析中...' },
      { key: 'initial', label: '初审中...' },
      { key: 'final', label: '复审中...' },
    ];

    // 只有开启自动搜索时，才显示搜索步骤
    if (enableAutoSearch) {
      return [
        baseSteps[0],
        { key: 'searching', label: '智能搜索补充资料...' },
        baseSteps[1],
        baseSteps[2],
      ];
    }

    return baseSteps;
  }, [enableAutoSearch]);

  // 计算当前步骤索引
  const currentStepIndex = useMemo(() => {
    if (status === 'completed') return steps.length;

    // 未开启自动搜索时，状态映射需要调整
    if (!enableAutoSearch) {
      switch (status) {
        case 'parsing':
          return 0;
        case 'initial':
          return 1;
        case 'final':
          return 2;
        default:
          return -1;
      }
    }

    // 开启自动搜索时的状态映射
    switch (status) {
      case 'parsing':
        return 0;
      case 'searching':
        return 1;
      case 'initial':
        return 2;
      case 'final':
        return 3;
      default:
        return -1;
    }
  }, [status, steps.length, enableAutoSearch]);

  // 自动滚动到底部
  useEffect(() => {
    if (contentRef.current) {
      contentRef.current.scrollTop = contentRef.current.scrollHeight;
    }
  }, [streamingContent]);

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
                  ? step.label.replace(/\.\.\.$/, '已完成')
                  : step.label}
              </span>

              {/* 搜索状态下的额外信息 - 只有开启自动搜索时才显示 */}
              {enableAutoSearch && step.key === 'searching' && status === 'searching' && (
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
            value={status === 'completed' ? steps.length : currentStepIndex}
            max={steps.length}
            color="blue"
            showValue={false}
          />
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
