import type { GenerationParameters, Message, StreamChunkHandler } from '@/types/llm';
import { LLMServiceError } from '@/types/llm';

const API_CONFIG = {
  BASE_URL: import.meta.env.VITE_DEEPSEEK_BASE_URL || 'https://api.deepseek.com',
  ENDPOINT: '/chat/completions',
  API_KEY: import.meta.env.VITE_DEEPSEEK_API_KEY,
};

export const generate = async (
  prompt: string,
  options?: {
    temperature?: number;
    maxTokens?: number;
    enableThinking?: boolean;
    response_format?: { type: 'json_object' | 'text' };
  }
): Promise<string> => {
  if (!API_CONFIG.API_KEY) {
    throw new LLMServiceError(
      'DeepSeek API Key 未配置',
      'API_KEY_MISSING'
    );
  }

  const requestBody = {
    model: options?.enableThinking ? 'deepseek-reasoner' : 'deepseek-chat',
    messages: [{ role: 'user', content: prompt }],
    stream: false,
    temperature: options?.temperature ?? 0.7,
    max_tokens: options?.maxTokens,
    response_format: options?.response_format,
  };

  const response = await fetch(`${API_CONFIG.BASE_URL}${API_CONFIG.ENDPOINT}`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${API_CONFIG.API_KEY}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(requestBody),
  });

  if (!response.ok) {
    throw new LLMServiceError(
      `DeepSeek API 错误: ${response.status}`,
      'API_ERROR'
    );
  }

  const data = await response.json();
  return data.choices[0]?.message?.content || '';
};

export const generateStream = async function* (
  messages: Message[],
  parameters: GenerationParameters,
  onChunk?: StreamChunkHandler,
): AsyncIterable<string> {
  if (!API_CONFIG.API_KEY) {
    throw new LLMServiceError(
      'DeepSeek API Key 未配置，请在 .env.local 中设置 VITE_DEEPSEEK_API_KEY',
      'API_KEY_MISSING',
    );
  }

  const requestBody = {
    model: parameters.enableThinking ? 'deepseek-reasoner' : 'deepseek-chat',
    messages,
    stream: true,
    temperature: parameters.temperature,
    max_tokens: parameters.maxTokens,
  };

  const response = await fetch(`${API_CONFIG.BASE_URL}${API_CONFIG.ENDPOINT}`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${API_CONFIG.API_KEY}`,
      'Content-Type': 'application/json',
      Accept: 'text/event-stream',
    },
    body: JSON.stringify(requestBody),
  });

  if (!response.ok) {
    const errorText = await response.text();
    throw new LLMServiceError(
      `DeepSeek API 错误: ${response.status} ${response.statusText} - ${errorText}`,
      'API_ERROR',
    );
  }

  if (!response.body) {
    throw new LLMServiceError('响应体为空', 'INVALID_RESPONSE');
  }

  const reader = response.body.getReader();
  const decoder = new TextDecoder();
  let buffer = '';
  let isThinking = false;

  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) {
        if (isThinking) {
          const chunk = '\n</think>\n\n';
          onChunk?.(chunk);
          yield chunk;
        }
        break;
      }

      buffer += decoder.decode(value, { stream: true });

      while (true) {
        const newlineIndex = buffer.indexOf('\n');
        if (newlineIndex === -1) break;

        const rawLine = buffer.slice(0, newlineIndex);
        buffer = buffer.slice(newlineIndex + 1);

        const line = rawLine.replace(/\r$/, '');
        if (!line.startsWith('data:')) continue;

        const data = line.slice('data:'.length).trimStart();
        if (data === '[DONE]') {
          if (isThinking) {
            const chunk = '\n</think>\n\n';
            onChunk?.(chunk);
            yield chunk;
            isThinking = false;
          }
          return;
        }

        try {
          const parsed = JSON.parse(data);
          const reasoningContent = parsed.choices[0]?.delta?.reasoning_content;
          const content = parsed.choices[0]?.delta?.content;

          if (reasoningContent) {
            if (!isThinking) {
              const chunk = '<think>\n';
              onChunk?.(chunk);
              yield chunk;
              isThinking = true;
            }
            onChunk?.(reasoningContent);
            yield reasoningContent;
          }

          if (content) {
            if (isThinking) {
              const chunk = '\n</think>\n\n';
              onChunk?.(chunk);
              yield chunk;
              isThinking = false;
            }
            onChunk?.(content);
            yield content;
          }
        } catch (parseError) {
          console.warn('解析 SSE 数据失败:', data);
        }
      }
    }
  } finally {
    reader.releaseLock();
  }
};

export const deepseekService = {
  generateStream,
  generate,
};
