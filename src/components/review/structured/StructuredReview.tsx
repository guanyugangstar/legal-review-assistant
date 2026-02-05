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
    if (!data || !isValid) {
      onError();
    }
  }, [data, isValid, onError]);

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
