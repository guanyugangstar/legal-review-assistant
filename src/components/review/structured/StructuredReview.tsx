import React, { useMemo } from 'react';
import {
  extractJsonFromMarkdown,
  isInitialReviewData,
  isFinalReviewData,
} from '@/utils/resultParser';
import { InitialReviewView } from './InitialReviewView';
import { FinalReviewView } from './FinalReviewView';

interface StructuredReviewProps {
  content: string;
  onError: () => void;
}

/**
 * 检查内容是否可能还在流式传输中（不完整）
 * 如果内容看起来是流式传输中，不应该触发错误
 */
function isLikelyStreaming(content: string): boolean {
  const trimmed = content.trim();

  // 1. 不以 } 或 ] 结尾，可能还在传输中
  if (!trimmed.endsWith('}') && !trimmed.endsWith(']')) {
    return true;
  }

  // 2. 内容太短，可能还没传输完
  if (trimmed.length < 100) {
    return true;
  }

  // 3. 检查是否有未闭合的字符串
  let inString = false;
  let escaped = false;
  for (let i = 0; i < trimmed.length; i++) {
    const char = trimmed[i];
    if (escaped) {
      escaped = false;
      continue;
    }
    if (char === '\\') {
      escaped = true;
      continue;
    }
    if (char === '"' && !inString) {
      inString = true;
    } else if (char === '"' && inString) {
      inString = false;
    }
  }

  return inString;
}

export const StructuredReview: React.FC<StructuredReviewProps> = ({ content, onError }) => {
  const data = useMemo(() => {
    try {
      return extractJsonFromMarkdown(content);
    } catch (e) {
      console.error('Failed to parse structured review content', e);
      return null;
    }
  }, [content]);

  const isValidInitial = data && isInitialReviewData(data);
  const isValidFinal = data && isFinalReviewData(data);
  const isValid = isValidInitial || isValidFinal;

  React.useEffect(() => {
    // 只有在内容看起来完整但解析失败时才触发错误
    // 如果内容还在流式传输中，静默等待，不触发错误
    if (!isLikelyStreaming(content) && (!data || !isValid)) {
      onError();
    }
  }, [data, isValid, onError, content]);

  if (!data) {
    return null;
  }

  if (isValidInitial) {
    return <InitialReviewView data={data} />;
  }

  if (isValidFinal) {
    return <FinalReviewView data={data} />;
  }

  return null;
};
