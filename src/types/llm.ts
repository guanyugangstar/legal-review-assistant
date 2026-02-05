// LLM 消息角色
export type MessageRole = 'system' | 'user' | 'assistant';

// LLM 消息
export interface Message {
  role: MessageRole;
  content: string;
}

// 生成参数
export interface GenerationParameters {
  provider: 'deepseek' | 'qwen';
  temperature: number;
  maxTokens: number;
  enableThinking?: boolean;
  topP?: number;
}

// 流式响应处理器
export type StreamChunkHandler = (chunk: string) => void;

// LLM 服务错误
export class LLMServiceError extends Error {
  constructor(
    message: string,
    public code: 'API_KEY_MISSING' | 'API_ERROR' | 'STREAM_ERROR' | 'INVALID_RESPONSE',
  ) {
    super(message);
    this.name = 'LLMServiceError';
  }
}
