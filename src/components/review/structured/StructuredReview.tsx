import React, { useMemo } from 'react';
import { 
  extractJsonFromMarkdown, 
  isInitialReviewData, 
  isFinalReviewData 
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

  // If parsing failed or data is invalid, trigger fallback to markdown view
  if (!data) {
    // We defer the onError call to avoid render-time side effects if possible, 
    // or just render nothing and let the parent handle the fallback via a separate check?
    // A better pattern: Render a "Parse Error" state or call onError in useEffect.
    // For simplicity, let's just render a hidden div that triggers the effect.
    // However, the cleanest way is to return null and let parent handle it if data is null.
    // But parent expects us to render something.
    // Let's call onError in an effect.
    React.useEffect(() => {
        onError();
    }, [onError]);
    return null;
  }

  if (isInitialReviewData(data)) {
    return <InitialReviewView data={data} />;
  }

  if (isFinalReviewData(data)) {
    return <FinalReviewView data={data} />;
  }

  // If data structure matches neither (e.g. unknown JSON), fallback
  React.useEffect(() => {
      onError();
  }, [onError]);
  
  return null;
};
