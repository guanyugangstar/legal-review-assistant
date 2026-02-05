import type { GenerationParameters, Message, StreamChunkHandler } from '@/types/llm';
import { LLMServiceError } from '@/types/llm';

const API_CONFIG = {
  BASE_URL:
    import.meta.env.VITE_QWEN_BASE_URL || 'https://dashscope.aliyuncs.com/compatible-mode/v1',
  ENDPOINT: '/chat/completions',
  API_KEY: import.meta.env.VITE_QWEN_API_KEY,
};

export const generateStream = async function* (
  messages: Message[],
  parameters: GenerationParameters,
  onChunk?: StreamChunkHandler,
): AsyncIterable<string> {
  if (!API_CONFIG.API_KEY) {
    throw new LLMServiceError(
      'Qwen API Key 未配置，请在 .env.local 中设置 VITE_QWEN_API_KEY',
      'API_KEY_MISSING',
    );
  }

  const requestBody = {
    model: 'qwen-max',
    messages,
    stream: true,
    temperature: parameters.temperature,
    max_tokens: parameters.maxTokens,
    top_p: parameters.topP,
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
      `Qwen API 错误: ${response.status} ${response.statusText} - ${errorText}`,
      'API_ERROR',
    );
  }

  if (!response.body) {
    throw new LLMServiceError('响应体为空', 'INVALID_RESPONSE');
  }

  const reader = response.body.getReader();
  const decoder = new TextDecoder();
  let buffer = '';

  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;

      buffer += decoder.decode(value, { stream: true });

      while (true) {
        const newlineIndex = buffer.indexOf('\n');
        if (newlineIndex === -1) break;

        const rawLine = buffer.slice(0, newlineIndex);
        buffer = buffer.slice(newlineIndex + 1);

        const line = rawLine.replace(/\r$/, '');
        if (!line.startsWith('data:')) continue;

        const data = line.slice('data:'.length).trimStart();
        if (data === '[DONE]') return;

        try {
          const parsed = JSON.parse(data);
          const delta = parsed.choices[0]?.delta;

          if (delta?.content) {
            onChunk?.(delta.content);
            yield delta.content;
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
