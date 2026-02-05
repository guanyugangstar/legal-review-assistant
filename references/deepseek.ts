import { GenerationParameters, WritingType } from '@/types/core';

const API_CONFIG = {
  BASE_URL: 'https://api.deepseek.com',
  ENDPOINT: '/chat/completions',
  API_KEY: import.meta.env.VITE_DEEPSEEK_API_KEY,
};

export const generateStream = async (
  messages: Array<{ role: string; content: string }>,
  parameters: GenerationParameters,
  onChunk?: (chunk: string) => void
): Promise<AsyncIterable<string>> => {
  if (!API_CONFIG.API_KEY) {
    throw new Error('DeepSeek API Key is required');
  }

  // https://api-docs.deepseek.com/zh-cn/api/create-chat-completion
  const requestBody = {
    model: parameters.enableThinking ? 'deepseek-reasoner' : 'deepseek-chat',
    messages,
    stream: true,
    temperature: parameters.temperature,
    // 对于 deepseek-reasoner 模型，max_tokens 包含思考链(CoT)和最终回答
    // 为了防止思考过程过长导致回答被截断，建议设置较大的 max_tokens (如 8k 或更高)
    max_tokens: parameters.maxTokens,
  };

  const response = await fetch(`${API_CONFIG.BASE_URL}${API_CONFIG.ENDPOINT}`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${API_CONFIG.API_KEY}`,
      'Content-Type': 'application/json',
      Accept: 'application/json', // Added Accept header based on docs
    },
    body: JSON.stringify(requestBody),
  });

  if (!response.ok) {
    throw new Error(`DeepSeek API error: ${response.status} ${response.statusText}`);
  }

  if (!response.body) {
    throw new Error('No response body received');
  }

  return processStreamResponse(response.body, onChunk);
};

const processStreamResponse = async function* (
  body: ReadableStream<Uint8Array>,
  onChunk?: (chunk: string) => void
): AsyncIterable<string> {
  const reader = body.getReader();
  const decoder = new TextDecoder();

  try {
    while (true) {
      const { done, value } = await reader.read();

      if (done) break;

      const chunk = decoder.decode(value, { stream: true });
      const lines = chunk.split('\n');

      for (const line of lines) {
        if (line.startsWith('data: ')) {
          const data = line.slice(6);

          if (data === '[DONE]') {
            return;
          }

          try {
            const parsed = JSON.parse(data);
            const reasoningContent = parsed.choices[0]?.delta?.reasoning_content;
            const content = parsed.choices[0]?.delta?.content;

            if (reasoningContent) {
              onChunk?.(`【思考】${reasoningContent}`);
              yield `【思考】${reasoningContent}`;
            }

            if (content) {
              onChunk?.(content);
              yield content;
            }
          } catch (error) {
            console.error('Failed to parse streaming data:', error);
          }
        }
      }
    }
  } finally {
    reader.releaseLock();
  }
};

export const getSystemPrompt = (writingType: WritingType): string => {
  // This is a fallback implementation.
  // The actual system prompt should be constructed from templates in the hooks layer.
  // This function might be deprecated or used for default values.
  const prompts: Record<WritingType, string> = {
    rewrite: '你是一个专业的改写助手，帮助用户改进和优化文本内容。',
    imitate: '你是一个仿写专家，根据用户提供的示例风格进行仿写。',
    'work-summary': '你是一个工作总结写作专家，擅长撰写各类工作总结。',
    'work-points': '你是一个工作要点提炼专家，善于提取和整理工作重点。',
    'leader-speech': '你是一个领导讲话稿写作专家，熟悉领导讲话的语言风格和结构。',
    statement: '你是一个表态发言写作专家，善于撰写正式表态发言稿。',
    'department-summary': '你是一个处室总结写作专家，擅长撰写部门工作总结。',
    'general-doc': '你是一个通用公文写作专家，熟悉各类公文的格式和要求。',
  };

  return prompts[writingType] || prompts['general-doc'];
};
