import React from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';

interface MarkdownRendererProps {
  content: string;
}

export const MarkdownRenderer: React.FC<MarkdownRendererProps> = ({ content }) => {
  // Extract thinking process: match <think>...</think> or unclosed <think>...
  const thinkMatch = content.match(/<think>([\s\S]*?)(?:<\/think>|$)/);
  const thinkingContent = thinkMatch ? thinkMatch[1] : null;

  // Remove thinking process, keep main content for Markdown rendering
  // If thinking tag is present but not closed (streaming), we remove everything from <think> to end
  const mainContent = content.replace(/<think>[\s\S]*?(?:<\/think>|$)/, '').trim();

  return (
    <div className="prose prose-blue max-w-none prose-headings:font-bold prose-h1:text-2xl prose-h2:text-xl prose-h3:text-lg prose-p:text-gray-700 prose-li:text-gray-700">
      {thinkingContent && (
        <details
          className="mb-6 rounded-lg border border-blue-100 bg-blue-50/50 overflow-hidden group"
          open={true}
        >
          <summary className="flex items-center gap-2 p-3 bg-blue-50 cursor-pointer hover:bg-blue-100 transition-colors select-none text-blue-700 font-medium text-sm">
            <svg
              className="w-4 h-4 transition-transform group-open:rotate-90"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
            </svg>
            <span>深度思考过程</span>
          </summary>
          <div className="p-4 text-sm text-gray-600 whitespace-pre-wrap font-mono leading-relaxed bg-white/50 border-t border-blue-100">
            {thinkingContent}
          </div>
        </details>
      )}
      <details open className="group">
        <summary className="flex items-center gap-2 p-3 mb-4 rounded-lg bg-gray-50 cursor-pointer hover:bg-gray-100 transition-colors select-none text-gray-700 font-bold text-lg border border-gray-200">
          <svg
            className="w-5 h-5 transition-transform group-open:rotate-90"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
          </svg>
          <span>审查结果</span>
        </summary>
        <div className="pl-2">
          <ReactMarkdown remarkPlugins={[remarkGfm]}>{mainContent}</ReactMarkdown>
        </div>
      </details>
    </div>
  );
};
