import { FileType } from './parser';
// 导出其他模块的类型
export type { DifyRetrieveRequest, DifyRetrieveResponse } from './dify';
export type { Message, MessageRole, GenerationParameters, StreamChunkHandler } from './llm';
export { LLMServiceError } from './llm';
export type { FileType, ParseResult } from './parser';
export { ParseError } from './parser';

// 审查状态
export type ReviewStatus =
  | 'idle'
  | 'parsing'
  | 'searching'
  | 'initial'
  | 'final'
  | 'completed'
  | 'error';

// 审查类型
export type ReviewType = 'contract' | 'policy';

// 合同角色
export type UserRole = 'party-a' | 'party-b' | 'party-c';

// 模型提供商
export type ModelProvider = 'deepseek' | 'qwen';

// 模型配置
export interface ModelConfig {
  provider: ModelProvider;
  modelId: string;
  temperature: number;
  topP: number;
  maxTokens: number;
  enableThinking?: boolean;
}

// 审查错误
export interface ReviewError {
  type: 'parse' | 'llm' | 'network' | 'unknown';
  message: string;
  recoverable: boolean;
}

// 审查记录
export interface ReviewRecord {
  id: string;
  createdAt: number;
  updatedAt: number;
  fileName: string;
  fileType: FileType;
  reviewType: ReviewType;
  userRole?: UserRole;
  initialConfig: ModelConfig;
  finalConfig: ModelConfig;
  parsedContent?: string;
  initialResult?: string;
  finalResult?: string;
  status: ReviewStatus;
  error?: ReviewError;
}
