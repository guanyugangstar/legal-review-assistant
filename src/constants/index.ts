import type { ModelConfig } from '@/types';

// 模型常量
export const MODELS = {
  deepseek: {
    chat: 'deepseek-chat',
    reasoner: 'deepseek-reasoner',
  },
  qwen: {
    max: 'qwen-max',
    plus: 'qwen-plus',
    turbo: 'qwen-turbo',
  },
} as const;

// 默认初审配置
export const DEFAULT_INITIAL_CONFIG: ModelConfig = {
  provider: 'deepseek',
  modelId: MODELS.deepseek.reasoner,
  temperature: 0.3,
  topP: 0.8,
  maxTokens: 8192,
  enableThinking: true,
};

// 默认复审配置
export const DEFAULT_FINAL_CONFIG: ModelConfig = {
  provider: 'qwen',
  modelId: MODELS.qwen.max,
  temperature: 0.2,
  topP: 0.7,
  maxTokens: 8192,
  enableThinking: true,
};

// 文件限制
export const FILE_LIMITS = {
  maxSize: 15 * 1024 * 1024, // 15MB
  allowedTypes: ['.docx', '.pdf', '.txt', '.md'],
};

// API 基础 URL
export const API_BASE_URL = {
  deepseek: import.meta.env.VITE_DEEPSEEK_BASE_URL || 'https://api.deepseek.com',
  qwen: import.meta.env.VITE_QWEN_BASE_URL || 'https://dashscope.aliyuncs.com/compatible-mode/v1',
};
