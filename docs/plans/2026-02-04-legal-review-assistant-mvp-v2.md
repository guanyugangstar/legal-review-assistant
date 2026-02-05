# 法律审查智能助手 - MVP 开发计划（修正版 v2）

> **修正说明**: 本版本修正了原计划中的依赖缺失、配置文件不完整、类型导入错误等问题。

**目标**: 实现完整的法律文档审查 MVP 功能，包括文档上传解析、合同/政策初审复审、LLM 模型配置和历史记录管理。

**架构**: 基于分层架构设计：
- 组件层：React 组件负责 UI 渲染
- 业务逻辑层：自定义 Hooks 串联审查流程
- 状态管理层：Zustand 管理审查流程状态
- 数据获取层：React Query 管理异步操作
- 基础服务层：LLM 服务和文档解析服务

**技术栈**: React 18 + TypeScript + Vite + Tailwind CSS + Zustand + React Query + mammoth.js + pdf.js + DeepSeek/Qwen API

---

## 📋 任务清单

1. ✅ 初始化项目配置（含完整依赖和配置文件）
2. ✅ 创建项目目录结构和类型定义
3. ✅ 实现 LLM 服务层
4. ✅ 实现文档解析服务
5. ✅ 实现状态管理（Zustand）
6. ✅ 实现提示词模板
7. ✅ 实现业务逻辑 Hooks
8. ✅ 实现 React Query 配置
9. ✅ 实现基础 UI 组件
10. ✅ 实现布局组件
11. ✅ 实现上传组件
12. ✅ 实现审查进度和结果组件
13. ✅ 实现页面组件
14. ✅ 实现应用入口
15. ✅ 创建环境变量模板
16. ✅ 最终验证和测试

---

## Task 1: 初始化项目配置

**目标**: 创建完整的项目配置，包括所有必要的依赖和配置文件

**Files:**
- Create: `package.json` - 项目依赖配置
- Create: `vite.config.ts` - Vite 构建配置
- Create: `tsconfig.json` - TypeScript 配置
- Create: `tsconfig.node.json` - Node 环境 TypeScript 配置
- Create: `tailwind.config.js` - Tailwind CSS 配置
- Create: `postcss.config.js` - PostCSS 配置
- Create: `.gitignore` - Git 忽略文件
- Create: `.env.local.example` - 环境变量模板


**Step 1: 创建 package.json**

```json
{
  "name": "legal-review-assistant",
  "version": "1.0.0",
  "type": "module",
  "scripts": {
    "dev": "vite",
    "build": "tsc && vite build",
    "preview": "vite preview",
    "lint": "eslint . --ext ts,tsx --report-unused-disable-directives --max-warnings 0",
    "lint:fix": "eslint . --ext ts,tsx --fix",
    "format": "prettier --write \"src/**/*.{ts,tsx,css,md}\"",
    "typecheck": "tsc --noEmit"
  },
  "dependencies": {
    "react": "^18.2.0",
    "react-dom": "^18.2.0",
    "@tanstack/react-query": "^5.17.0",
    "zustand": "^4.5.0",
    "mammoth": "^1.6.0",
    "pdfjs-dist": "^4.0.379",
    "react-markdown": "^9.0.1",
    "remark-gfm": "^4.0.0",
    "date-fns": "^3.0.6",
    "uuid": "^9.0.1"
  },
  "devDependencies": {
    "@types/react": "^18.2.48",
    "@types/react-dom": "^18.2.18",
    "@types/uuid": "^9.0.7",
    "@types/node": "^20.11.5",
    "@vitejs/plugin-react": "^4.2.1",
    "typescript": "^5.3.3",
    "vite": "^5.0.11",
    "tailwindcss": "^3.4.1",
    "@tailwindcss/typography": "^0.5.10",
    "postcss": "^8.4.33",
    "autoprefixer": "^10.4.16",
    "eslint": "^8.56.0",
    "@typescript-eslint/eslint-plugin": "^6.19.0",
    "@typescript-eslint/parser": "^6.19.0",
    "eslint-plugin-react-hooks": "^4.6.0",
    "eslint-plugin-react-refresh": "^0.4.5",
    "prettier": "^3.2.4"
  }
}
```

**Step 2: 创建 vite.config.ts**

```typescript
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import path from 'path';

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
  server: {
    port: 3000,
    open: true,
  },
  build: {
    outDir: 'dist',
    sourcemap: false,
  },
});
```

**Step 3: 创建 tsconfig.json**

```json
{
  "compilerOptions": {
    "target": "ES2020",
    "useDefineForClassFields": true,
    "lib": ["ES2020", "DOM", "DOM.Iterable"],
    "module": "ESNext",
    "skipLibCheck": true,
    "moduleResolution": "bundler",
    "allowImportingTsExtensions": true,
    "resolveJsonModule": true,
    "isolatedModules": true,
    "noEmit": true,
    "jsx": "react-jsx",
    "strict": true,
    "noUnusedLocals": true,
    "noUnusedParameters": true,
    "noFallthroughCasesInSwitch": true,
    "baseUrl": ".",
    "paths": {
      "@/*": ["src/*"]
    }
  },
  "include": ["src"],
  "references": [{ "path": "./tsconfig.node.json" }]
}
```

**Step 4: 创建 tsconfig.node.json**

```json
{
  "compilerOptions": {
    "composite": true,
    "skipLibCheck": true,
    "module": "ESNext",
    "moduleResolution": "bundler",
    "allowSyntheticDefaultImports": true
  },
  "include": ["vite.config.ts"]
}
```

**Step 5: 创建 tailwind.config.js**

```javascript
/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {},
  },
  plugins: [
    require('@tailwindcss/typography'),
  ],
}
```

**Step 6: 创建 postcss.config.js**

```javascript
export default {
  plugins: {
    tailwindcss: {},
    autoprefixer: {},
  },
}
```

**Step 7: 创建 .gitignore**

```gitignore
# 依赖
node_modules/
.pnpm-store/

# 构建产物
dist/
dist-ssr/
*.local

# 环境变量
.env.local
.env.*.local

# 编辑器
.vscode/
.idea/
*.swp
*.swo
*~

# 操作系统
.DS_Store
Thumbs.db

# 日志
logs/
*.log
npm-debug.log*
yarn-debug.log*
yarn-error.log*
pnpm-debug.log*
```

**Step 8: 创建 .env.local.example**

```bash
# LLM API 配置
VITE_DEEPSEEK_API_KEY=your_deepseek_api_key_here
VITE_QWEN_API_KEY=your_qwen_api_key_here

# API 基础 URL（可选）
VITE_DEEPSEEK_BASE_URL=https://api.deepseek.com
VITE_QWEN_BASE_URL=https://dashscope.aliyuncs.com/compatible-mode/v1

# 应用配置
VITE_APP_NAME=法律审查智能助手
VITE_APP_VERSION=1.0.0
```

**Step 9: 安装依赖**

```cmd
pnpm install
```

**Step 10: 提交**

```bash
git add package.json vite.config.ts tsconfig.json tsconfig.node.json tailwind.config.js postcss.config.js .gitignore .env.local.example
git commit -m "chore: 初始化项目配置和依赖"
```

---

## Task 2: 创建项目目录结构和类型定义

**目标**: 建立完整的项目目录结构，定义所有 TypeScript 类型

**Files:**
- Create: `src/types/index.ts` - 主类型定义
- Create: `src/types/llm.ts` - LLM 相关类型
- Create: `src/types/parser.ts` - 文档解析类型
- Create: `src/constants/index.ts` - 常量定义
- Create: `src/utils/index.ts` - 工具函数
- Create: `src/index.css` - 全局样式

**Step 1: 创建 src/types/llm.ts**

```typescript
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
    public code: 'API_KEY_MISSING' | 'API_ERROR' | 'STREAM_ERROR' | 'INVALID_RESPONSE'
  ) {
    super(message);
    this.name = 'LLMServiceError';
  }
}
```

**Step 2: 创建 src/types/parser.ts**

```typescript
// 文件类型
export type FileType = 'docx' | 'pdf' | 'txt' | 'md';

// 解析结果
export interface ParseResult {
  content: string;
  fileType: FileType;
  fileName: string;
}

// 解析错误
export class ParseError extends Error {
  constructor(
    message: string,
    public code: 'FILE_TOO_LARGE' | 'UNSUPPORTED_FORMAT' | 'PARSE_FAILED'
  ) {
    super(message);
    this.name = 'ParseError';
  }
}
```

**Step 3: 创建 src/types/index.ts**

```typescript
// 导出其他模块的类型
export type { Message, MessageRole, GenerationParameters, StreamChunkHandler } from './llm';
export { LLMServiceError } from './llm';
export type { FileType, ParseResult } from './parser';
export { ParseError } from './parser';

// 审查状态
export type ReviewStatus = 
  | 'idle' 
  | 'parsing' 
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
```

**Step 4: 创建 src/constants/index.ts**

```typescript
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
```

**Step 5: 创建 src/utils/index.ts**

```typescript
import { v4 as uuidv4 } from 'uuid';

// 生成唯一 ID
export function generateId(): string {
  return uuidv4();
}

// 格式化文件大小
export function formatFileSize(bytes: number): string {
  if (bytes < 1024) return bytes + ' B';
  if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB';
  return (bytes / (1024 * 1024)).toFixed(1) + ' MB';
}

// 格式化时间
export function formatTime(timestamp: number): string {
  return new Date(timestamp).toLocaleString('zh-CN');
}

// 获取文件扩展名
export function getFileExtension(fileName: string): string {
  return fileName.slice(((fileName.lastIndexOf('.') - 1) >>> 0) + 2).toLowerCase();
}

// 验证文件类型
export function isValidFileType(fileName: string): boolean {
  const ext = getFileExtension(fileName);
  return ['docx', 'pdf', 'txt', 'md'].includes(ext);
}
```

**Step 6: 创建 src/index.css**

```css
@tailwind base;
@tailwind components;
@tailwind utilities;

body {
  margin: 0;
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', 'Roboto', 'Oxygen',
    'Ubuntu', 'Cantarell', 'Fira Sans', 'Droid Sans', 'Helvetica Neue',
    sans-serif;
  -webkit-font-smoothing: antialiased;
  -moz-osx-font-smoothing: grayscale;
}

code {
  font-family: source-code-pro, Menlo, Monaco, Consolas, 'Courier New',
    monospace;
}
```

**Step 7: 提交**

```bash
git add src/types/ src/constants/ src/utils/ src/index.css
git commit -m "feat: 添加类型定义、常量和工具函数"
```

---

## Task 3: 实现 LLM 服务层

**目标**: 实现 DeepSeek 和 Qwen 的流式响应处理

**Files:**
- Create: `src/services/llm/deepseek.ts` - DeepSeek 实现
- Create: `src/services/llm/qwen.ts` - Qwen 实现
- Create: `src/services/llm/index.ts` - 统一入口

**Step 1: 创建 src/services/llm/deepseek.ts**

```typescript
import type { GenerationParameters, Message, StreamChunkHandler } from '@/types/llm';
import { LLMServiceError } from '@/types/llm';

const API_CONFIG = {
  BASE_URL: import.meta.env.VITE_DEEPSEEK_BASE_URL || 'https://api.deepseek.com',
  ENDPOINT: '/chat/completions',
  API_KEY: import.meta.env.VITE_DEEPSEEK_API_KEY,
};

export const generateStream = async function* (
  messages: Message[],
  parameters: GenerationParameters,
  onChunk?: StreamChunkHandler
): AsyncIterable<string> {
  if (!API_CONFIG.API_KEY) {
    throw new LLMServiceError(
      'DeepSeek API Key 未配置，请在 .env.local 中设置 VITE_DEEPSEEK_API_KEY',
      'API_KEY_MISSING'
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
      'API_ERROR'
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
          const reasoningContent = parsed.choices[0]?.delta?.reasoning_content;
          const content = parsed.choices[0]?.delta?.content;

          if (reasoningContent) {
            const chunk = `【思考】${reasoningContent}`;
            onChunk?.(chunk);
            yield chunk;
          }

          if (content) {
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
```

**Step 2: 创建 src/services/llm/qwen.ts**

```typescript
import type { GenerationParameters, Message, StreamChunkHandler } from '@/types/llm';
import { LLMServiceError } from '@/types/llm';

const API_CONFIG = {
  BASE_URL: import.meta.env.VITE_QWEN_BASE_URL || 'https://dashscope.aliyuncs.com/compatible-mode/v1',
  ENDPOINT: '/chat/completions',
  API_KEY: import.meta.env.VITE_QWEN_API_KEY,
};

export const generateStream = async function* (
  messages: Message[],
  parameters: GenerationParameters,
  onChunk?: StreamChunkHandler
): AsyncIterable<string> {
  if (!API_CONFIG.API_KEY) {
    throw new LLMServiceError(
      'Qwen API Key 未配置，请在 .env.local 中设置 VITE_QWEN_API_KEY',
      'API_KEY_MISSING'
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
      'API_ERROR'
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
```

**Step 3: 创建 src/services/llm/index.ts**

```typescript
import { generateStream as deepseekGenerateStream } from './deepseek';
import { generateStream as qwenGenerateStream } from './qwen';
import type { Message, GenerationParameters, StreamChunkHandler } from '@/types/llm';

export const generateStream = async (
  messages: Message[],
  parameters: GenerationParameters,
  onChunk?: StreamChunkHandler
): Promise<AsyncIterable<string>> => {
  if (parameters.provider === 'qwen') {
    return qwenGenerateStream(messages, parameters, onChunk);
  }
  return deepseekGenerateStream(messages, parameters, onChunk);
};

export { LLMServiceError } from '@/types/llm';
```

**Step 4: 提交**

```bash
git add src/services/llm/
git commit -m "feat: 实现 LLM 服务层（DeepSeek + Qwen）"
```

---

## Task 4: 实现文档解析服务

**目标**: 实现 Word、PDF、文本文件的解析功能

**Files:**
- Create: `src/services/parser/word.ts` - Word 解析
- Create: `src/services/parser/pdf.ts` - PDF 解析
- Create: `src/services/parser/text.ts` - 文本解析
- Create: `src/services/parser/index.ts` - 统一入口

**Step 1: 创建 src/services/parser/word.ts**

```typescript
import mammoth from 'mammoth';
import { ParseError } from '@/types/parser';

export async function parseWord(file: File): Promise<string> {
  try {
    const arrayBuffer = await file.arrayBuffer();
    const result = await mammoth.extractRawText({ arrayBuffer });
    
    if (!result.value || result.value.trim().length === 0) {
      throw new ParseError('文档内容为空或无法读取', 'PARSE_FAILED');
    }
    
    return result.value;
  } catch (error) {
    if (error instanceof ParseError) throw error;
    throw new ParseError(
      `Word 文档解析失败: ${error instanceof Error ? error.message : '未知错误'}`,
      'PARSE_FAILED'
    );
  }
}
```

**Step 2: 创建 src/services/parser/pdf.ts**

```typescript
import * as pdfjsLib from 'pdfjs-dist';
import { ParseError } from '@/types/parser';

// 配置 PDF.js worker
pdfjsLib.GlobalWorkerOptions.workerSrc = `//cdnjs.cloudflare.com/ajax/libs/pdf.js/${pdfjsLib.version}/pdf.worker.min.js`;

export async function parsePdf(file: File): Promise<string> {
  try {
    const arrayBuffer = await file.arrayBuffer();
    const pdf = await pdfjsLib.getDocument({ data: arrayBuffer }).promise;
    
    let text = '';
    for (let i = 1; i <= pdf.numPages; i++) {
      const page = await pdf.getPage(i);
      const content = await page.getTextContent();
      const strings = content.items.map((item: any) => item.str);
      text += strings.join(' ') + '\n\n';
    }
    
    if (!text || text.trim().length === 0) {
      throw new ParseError('PDF 内容为空或无法读取', 'PARSE_FAILED');
    }
    
    return text;
  } catch (error) {
    if (error instanceof ParseError) throw error;
    throw new ParseError(
      `PDF 文档解析失败: ${error instanceof Error ? error.message : '未知错误'}`,
      'PARSE_FAILED'
    );
  }
}
```

**Step 3: 创建 src/services/parser/text.ts**

```typescript
import { ParseError } from '@/types/parser';

export async function parseText(file: File): Promise<string> {
  try {
    const text = await file.text();
    
    if (!text || text.trim().length === 0) {
      throw new ParseError('文本文件内容为空', 'PARSE_FAILED');
    }
    
    return text;
  } catch (error) {
    if (error instanceof ParseError) throw error;
    throw new ParseError(
      `文本文件解析失败: ${error instanceof Error ? error.message : '未知错误'}`,
      'PARSE_FAILED'
    );
  }
}
```

**Step 4: 创建 src/services/parser/index.ts**

```typescript
import { parseWord } from './word';
import { parsePdf } from './pdf';
import { parseText } from './text';
import { getFileExtension } from '@/utils';
import { FILE_LIMITS } from '@/constants';
import type { FileType, ParseResult } from '@/types/parser';
import { ParseError } from '@/types/parser';

export async function parseDocument(file: File): Promise<ParseResult> {
  // 检查文件大小
  if (file.size > FILE_LIMITS.maxSize) {
    throw new ParseError(
      `文件大小超过限制（最大 ${FILE_LIMITS.maxSize / 1024 / 1024}MB）`,
      'FILE_TOO_LARGE'
    );
  }

  // 检查文件类型
  const ext = getFileExtension(file.name) as FileType;
  if (!FILE_LIMITS.allowedTypes.includes('.' + ext)) {
    throw new ParseError(
      `不支持的文件格式，仅支持: ${FILE_LIMITS.allowedTypes.join('、')}`,
      'UNSUPPORTED_FORMAT'
    );
  }

  let content: string;

  try {
    switch (ext) {
      case 'docx':
        content = await parseWord(file);
        break;
      case 'pdf':
        content = await parsePdf(file);
        break;
      case 'txt':
      case 'md':
        content = await parseText(file);
        break;
      default:
        throw new ParseError('不支持的文件格式', 'UNSUPPORTED_FORMAT');
    }
  } catch (error) {
    if (error instanceof ParseError) throw error;
    throw new ParseError(
      `文档解析失败: ${error instanceof Error ? error.message : '未知错误'}`,
      'PARSE_FAILED'
    );
  }

  return {
    content,
    fileType: ext,
    fileName: file.name,
  };
}

export { ParseError } from '@/types/parser';
export type { ParseResult, FileType } from '@/types/parser';
```

**Step 5: 验证解析功能**

```cmd
pnpm typecheck
```

**Step 6: 提交**

```bash
git add src/services/parser/
git commit -m "feat: 实现文档解析服务（Word/PDF/Text）"
```

---

## Task 5: 实现状态管理（Zustand）

**目标**: 使用 Zustand 管理审查流程状态、历史记录和配置

**Files:**
- Create: `src/stores/reviewStore.ts` - 审查状态
- Create: `src/stores/historyStore.ts` - 历史记录
- Create: `src/stores/configStore.ts` - 配置管理
- Create: `src/stores/index.ts` - 统一导出

**Step 1: 创建 src/stores/reviewStore.ts**

```typescript
import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { ReviewRecord, ReviewStatus, ReviewError } from '@/types';

interface ReviewState {
  currentRecord: ReviewRecord | null;
  setCurrentRecord: (record: ReviewRecord | null) => void;
  
  status: ReviewStatus;
  setStatus: (status: ReviewStatus) => void;
  
  streamingContent: string;
  setStreamingContent: (content: string) => void;
  appendStreamingContent: (chunk: string) => void;
  clearStreamingContent: () => void;
  
  error: ReviewError | null;
  setError: (error: ReviewError | null) => void;
  clearError: () => void;
  
  reset: () => void;
}

const initialState = {
  currentRecord: null,
  status: 'idle' as ReviewStatus,
  streamingContent: '',
  error: null,
};

export const useReviewStore = create<ReviewState>()(
  persist(
    (set) => ({
      ...initialState,
      
      setCurrentRecord: (record) => set({ currentRecord: record }),
      
      setStatus: (status) => set({ status }),
      
      setStreamingContent: (content) => set({ streamingContent: content }),
      
      appendStreamingContent: (chunk) =>
        set((state) => ({
          streamingContent: state.streamingContent + chunk,
        })),
      
      clearStreamingContent: () => set({ streamingContent: '' }),
      
      setError: (error) => set({ error }),
      
      clearError: () => set({ error: null }),
      
      reset: () => set(initialState),
    }),
    {
      name: 'review-state',
      partialize: (state) => ({
        status: state.status,
        currentRecord: state.currentRecord,
      }),
    }
  )
);
```

**Step 2: 创建 src/stores/historyStore.ts**

```typescript
import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { ReviewRecord } from '@/types';
import { generateId } from '@/utils';

interface HistoryState {
  records: ReviewRecord[];
  addRecord: (record: Omit<ReviewRecord, 'id' | 'createdAt' | 'updatedAt'>) => ReviewRecord;
  updateRecord: (id: string, updates: Partial<ReviewRecord>) => void;
  deleteRecord: (id: string) => void;
  getRecord: (id: string) => ReviewRecord | undefined;
  clearHistory: () => void;
}

export const useHistoryStore = create<HistoryState>()(
  persist(
    (set, get) => ({
      records: [],
      
      addRecord: (recordData) => {
        const now = Date.now();
        const record: ReviewRecord = {
          ...recordData,
          id: generateId(),
          createdAt: now,
          updatedAt: now,
        };
        
        set((state) => ({
          records: [record, ...state.records],
        }));
        
        return record;
      },
      
      updateRecord: (id, updates) =>
        set((state) => ({
          records: state.records.map((r) =>
            r.id === id ? { ...r, ...updates, updatedAt: Date.now() } : r
          ),
        })),
      
      deleteRecord: (id) =>
        set((state) => ({
          records: state.records.filter((r) => r.id !== id),
        })),
      
      getRecord: (id) => get().records.find((r) => r.id === id),
      
      clearHistory: () => set({ records: [] }),
    }),
    {
      name: 'review-history',
    }
  )
);
```

**Step 3: 创建 src/stores/configStore.ts**

```typescript
import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { ModelConfig } from '@/types';
import { DEFAULT_INITIAL_CONFIG, DEFAULT_FINAL_CONFIG } from '@/constants';

interface ConfigState {
  initialConfig: ModelConfig;
  finalConfig: ModelConfig;
  setInitialConfig: (config: ModelConfig) => void;
  setFinalConfig: (config: ModelConfig) => void;
  resetConfig: () => void;
}

export const useConfigStore = create<ConfigState>()(
  persist(
    (set) => ({
      initialConfig: DEFAULT_INITIAL_CONFIG,
      finalConfig: DEFAULT_FINAL_CONFIG,
      
      setInitialConfig: (config) => set({ initialConfig: config }),
      
      setFinalConfig: (config) => set({ finalConfig: config }),
      
      resetConfig: () =>
        set({
          initialConfig: DEFAULT_INITIAL_CONFIG,
          finalConfig: DEFAULT_FINAL_CONFIG,
        }),
    }),
    {
      name: 'app-config',
    }
  )
);
```

**Step 4: 创建 src/stores/index.ts**

```typescript
export { useReviewStore } from './reviewStore';
export { useHistoryStore } from './historyStore';
export { useConfigStore } from './configStore';
```

**Step 5: 提交**

```bash
git add src/stores/
git commit -m "feat: 实现 Zustand 状态管理"
```

---

## Task 6: 实现提示词模板

**目标**: 创建模板加载和消息构建功能

**Files:**
- Create: `src/templates/prompts/index.ts` - 模板导出和消息构建

**说明**: 提示词模板文件已存在于 `src/templates/prompts/` 目录：
- `contract-initial.md` - 合同初审
- `contract-final.md` - 合同复审
- `policy-initial.md` - 政策初审
- `policy-final.md` - 政策复审

**Step 1: 创建 src/templates/prompts/index.ts**

```typescript
import contractInitial from './contract-initial.md?raw';
import contractFinal from './contract-final.md?raw';
import policyInitial from './policy-initial.md?raw';
import policyFinal from './policy-final.md?raw';

// 模板映射
export const templates = {
  contract: {
    initial: contractInitial,
    final: contractFinal,
  },
  policy: {
    initial: policyInitial,
    final: policyFinal,
  },
} as const;

/**
 * 构建消息数组
 * @param template 提示词模板（作为 system message）
 * @param userContent 用户内容（作为 user message）
 * @param userRole 用户角色（可选，附加到 system message）
 * @returns 消息数组
 */
export function buildMessages(
  template: string,
  userContent: string,
  userRole?: string
): Array<{ role: 'system' | 'user'; content: string }> {
  // 如果有用户角色，在模板末尾附加说明
  const systemContent = userRole 
    ? `${template}\n\n## 用户角色信息\n${userRole}` 
    : template;
  
  return [
    { role: 'system', content: systemContent },
    { role: 'user', content: userContent },
  ];
}
```

**Step 2: 提交**

```bash
git add src/templates/prompts/index.ts
git commit -m "feat: 添加提示词模板加载和消息构建"
```

---

## Task 7: 实现业务逻辑 Hooks

**目标**: 创建文档解析、初审、复审和完整审查流程的 Hooks

**Files:**
- Create: `src/hooks/useParseDocument.ts` - 文档解析 Hook
- Create: `src/hooks/useInitialReview.ts` - 初审 Hook
- Create: `src/hooks/useFinalReview.ts` - 复审 Hook
- Create: `src/hooks/useReviewFlow.ts` - 审查流程 Hook
- Create: `src/hooks/index.ts` - 统一导出

**Step 1: 创建 src/hooks/useParseDocument.ts**

```typescript
import { useMutation } from '@tanstack/react-query';
import { parseDocument } from '@/services/parser';
import type { ParseResult } from '@/types/parser';

export function useParseDocument() {
  return useMutation<ParseResult, Error, File>({
    mutationFn: parseDocument,
  });
}
```

**Step 2: 创建 src/hooks/useInitialReview.ts**

```typescript
import { useMutation } from '@tanstack/react-query';
import { generateStream } from '@/services/llm';
import { templates, buildMessages } from '@/templates/prompts';
import type { ModelConfig, ReviewType, UserRole } from '@/types';

interface UseInitialReviewOptions {
  config: ModelConfig;
  reviewType: ReviewType;
  userRole?: UserRole;
}

export function useInitialReview() {
  return useMutation({
    mutationFn: async ({
      content,
      options,
      onChunk,
    }: {
      content: string;
      options: UseInitialReviewOptions;
      onChunk?: (chunk: string) => void;
    }): Promise<string> => {
      // 获取对应的模板
      const template = options.reviewType === 'contract'
        ? templates.contract.initial
        : templates.policy.initial;

      // 构建用户角色说明
      const userRoleInfo = options.userRole
        ? `用户角色：${
            options.userRole === 'party-a' ? '甲方' : 
            options.userRole === 'party-b' ? '乙方' : '丙方'
          }`
        : undefined;

      // 构建消息：模板 → system，用户内容 → user
      const messages = buildMessages(template, content, userRoleInfo);

      let result = '';
      const stream = await generateStream(messages, options.config, onChunk);

      for await (const chunk of stream) {
        result += chunk;
      }

      return result;
    },
  });
}
```

**Step 3: 创建 src/hooks/useFinalReview.ts**

```typescript
import { useMutation } from '@tanstack/react-query';
import { generateStream } from '@/services/llm';
import { templates, buildMessages } from '@/templates/prompts';
import type { ModelConfig, ReviewType } from '@/types';

interface UseFinalReviewOptions {
  config: ModelConfig;
  reviewType: ReviewType;
}

export function useFinalReview() {
  return useMutation({
    mutationFn: async ({
      initialResult,
      options,
      onChunk,
    }: {
      initialResult: string;
      options: UseFinalReviewOptions;
      onChunk?: (chunk: string) => void;
    }): Promise<string> => {
      // 获取对应的模板
      const template = options.reviewType === 'contract'
        ? templates.contract.final
        : templates.policy.final;

      // 构建消息：模板 → system，初审结果 → user
      const messages = buildMessages(template, initialResult);

      let result = '';
      const stream = await generateStream(messages, options.config, onChunk);

      for await (const chunk of stream) {
        result += chunk;
      }

      return result;
    },
  });
}
```

**Step 4: 创建 src/hooks/useReviewFlow.ts**

```typescript
import { useCallback } from 'react';
import { useReviewStore, useHistoryStore, useConfigStore } from '@/stores';
import { useParseDocument } from './useParseDocument';
import { useInitialReview } from './useInitialReview';
import { useFinalReview } from './useFinalReview';
import type { ReviewType, UserRole } from '@/types';

export function useReviewFlow() {
  const { 
    setStatus, 
    setCurrentRecord, 
    setError, 
    appendStreamingContent, 
    clearStreamingContent, 
    reset 
  } = useReviewStore();
  
  const { addRecord, updateRecord } = useHistoryStore();
  const { initialConfig, finalConfig } = useConfigStore();

  const parseMutation = useParseDocument();
  const initialMutation = useInitialReview();
  const finalMutation = useFinalReview();

  const startReview = useCallback(
    async (file: File, reviewType: ReviewType, userRole?: UserRole) => {
      try {
        // 1. 解析文档
        setStatus('parsing');
        clearStreamingContent();

        const parseResult = await parseMutation.mutateAsync(file);

        // 创建审查记录
        const record = addRecord({
          fileName: parseResult.fileName,
          fileType: parseResult.fileType,
          reviewType,
          userRole,
          initialConfig,
          finalConfig,
          parsedContent: parseResult.content,
          status: 'parsing',
        });

        setCurrentRecord(record);
        setError(null);

        // 2. 初审
        setStatus('initial');

        const initialResult = await initialMutation.mutateAsync({
          content: parseResult.content,
          options: {
            config: initialConfig,
            reviewType,
            userRole,
          },
          onChunk: appendStreamingContent,
        });

        updateRecord(record.id, {
          status: 'initial',
          initialResult,
        });

        // 3. 复审
        setStatus('final');
        clearStreamingContent();

        const finalResult = await finalMutation.mutateAsync({
          initialResult,
          options: {
            config: finalConfig,
            reviewType,
          },
          onChunk: appendStreamingContent,
        });

        // 4. 完成
        updateRecord(record.id, {
          status: 'completed',
          finalResult,
        });

        setStatus('completed');
      } catch (error) {
        const reviewError = {
          type: 'unknown' as const,
          message: error instanceof Error ? error.message : '未知错误',
          recoverable: false,
        };

        setError(reviewError);
        setStatus('error');
      }
    },
    [
      setStatus,
      setCurrentRecord,
      setError,
      appendStreamingContent,
      clearStreamingContent,
      addRecord,
      updateRecord,
      initialConfig,
      finalConfig,
      parseMutation,
      initialMutation,
      finalMutation,
    ]
  );

  return {
    startReview,
    parseMutation,
    initialMutation,
    finalMutation,
    reset,
  };
}
```

**Step 5: 创建 src/hooks/index.ts**

```typescript
export { useParseDocument } from './useParseDocument';
export { useInitialReview } from './useInitialReview';
export { useFinalReview } from './useFinalReview';
export { useReviewFlow } from './useReviewFlow';
```

**Step 6: 验证业务逻辑**

```cmd
pnpm typecheck
pnpm lint
```

**Step 7: 提交**

```bash
git add src/hooks/
git commit -m "feat: 实现业务逻辑 Hooks"
```

---

## Task 8: 实现 React Query 配置

**目标**: 配置 React Query 客户端和查询键

**Files:**
- Create: `src/query/client.ts` - QueryClient 配置
- Create: `src/query/keys.ts` - 查询键定义
- Create: `src/query/index.ts` - 统一导出

**Step 1: 创建 src/query/client.ts**

```typescript
import { QueryClient } from '@tanstack/react-query';

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 1000 * 60 * 5, // 5 分钟
      gcTime: 1000 * 60 * 10, // 10 分钟（原 cacheTime）
      retry: 1,
      refetchOnWindowFocus: false,
    },
    mutations: {
      retry: 0,
    },
  },
});
```

**Step 2: 创建 src/query/keys.ts**

```typescript
export const queryKeys = {
  history: ['history'] as const,
  record: (id: string) => ['record', id] as const,
  config: ['config'] as const,
};
```

**Step 3: 创建 src/query/index.ts**

```typescript
export { queryClient } from './client';
export { queryKeys } from './keys';
```

**Step 4: 提交**

```bash
git add src/query/
git commit -m "feat: 添加 React Query 配置"
```

---

## Task 9: 实现基础 UI 组件

**目标**: 创建可复用的基础 UI 组件

**Files:**
- Create: `src/components/common/Button.tsx` - 按钮组件
- Create: `src/components/common/Card.tsx` - 卡片组件
- Create: `src/components/common/Select.tsx` - 选择器组件
- Create: `src/components/common/Progress.tsx` - 进度条组件
- Create: `src/components/settings/ParameterSlider.tsx` - 参数滑块组件
- Create: `src/components/settings/ModelSelector.tsx` - 模型选择器组件

**Step 1: 创建 src/components/common/Button.tsx**

```typescript
import React from 'react';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'danger' | 'ghost';
  size?: 'sm' | 'md' | 'lg';
  loading?: boolean;
}

export const Button: React.FC<ButtonProps> = ({
  children,
  variant = 'primary',
  size = 'md',
  loading = false,
  disabled,
  className = '',
  ...props
}) => {
  const baseStyles = 'inline-flex items-center justify-center font-medium rounded-lg transition-colors focus:outline-none focus:ring-2 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed';
  
  const variantStyles = {
    primary: 'bg-blue-600 text-white hover:bg-blue-700 focus:ring-blue-500',
    secondary: 'bg-gray-200 text-gray-900 hover:bg-gray-300 focus:ring-gray-500',
    danger: 'bg-red-600 text-white hover:bg-red-700 focus:ring-red-500',
    ghost: 'bg-transparent text-gray-700 hover:bg-gray-100 focus:ring-gray-500',
  };
  
  const sizeStyles = {
    sm: 'px-3 py-1.5 text-sm',
    md: 'px-4 py-2 text-base',
    lg: 'px-6 py-3 text-lg',
  };

  return (
    <button
      className={`${baseStyles} ${variantStyles[variant]} ${sizeStyles[size]} ${className}`}
      disabled={disabled || loading}
      {...props}
    >
      {loading && (
        <svg className="animate-spin -ml-1 mr-2 h-4 w-4" fill="none" viewBox="0 0 24 24">
          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
        </svg>
      )}
      {children}
    </button>
  );
};
```

**Step 2: 创建 src/components/common/Card.tsx**

```typescript
import React from 'react';

interface CardProps {
  children: React.ReactNode;
  title?: string;
  padding?: 'none' | 'sm' | 'md' | 'lg';
  className?: string;
}

export const Card: React.FC<CardProps> = ({
  children,
  title,
  padding = 'md',
  className = '',
}) => {
  const paddingStyles = {
    none: '',
    sm: 'p-3',
    md: 'p-4',
    lg: 'p-6',
  };

  return (
    <div className={`bg-white rounded-lg shadow-sm border border-gray-200 ${className}`}>
      {title && (
        <div className="px-6 py-4 border-b border-gray-200">
          <h3 className="text-lg font-semibold text-gray-900">{title}</h3>
        </div>
      )}
      <div className={paddingStyles[padding]}>{children}</div>
    </div>
  );
};
```

**Step 3: 创建 src/components/common/Select.tsx**

```typescript
import React from 'react';

interface SelectOption {
  value: string;
  label: string;
}

interface SelectProps {
  label?: string;
  options: SelectOption[];
  value: string;
  onChange: (value: string) => void;
  className?: string;
  disabled?: boolean;
}

export const Select: React.FC<SelectProps> = ({
  label,
  options,
  value,
  onChange,
  className = '',
  disabled = false,
}) => {
  return (
    <div className={className}>
      {label && (
        <label className="block text-sm font-medium text-gray-700 mb-1">
          {label}
        </label>
      )}
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        disabled={disabled}
        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:bg-gray-100 disabled:cursor-not-allowed"
      >
        {options.map((opt) => (
          <option key={opt.value} value={opt.value}>
            {opt.label}
          </option>
        ))}
      </select>
    </div>
  );
};
```

**Step 4: 创建 src/components/common/Progress.tsx**

```typescript
import React from 'react';

interface ProgressProps {
  value: number;
  max?: number;
  showValue?: boolean;
  size?: 'sm' | 'md' | 'lg';
  color?: 'blue' | 'green' | 'yellow' | 'red';
}

export const Progress: React.FC<ProgressProps> = ({
  value,
  max = 100,
  showValue = true,
  size = 'md',
  color = 'blue',
}) => {
  const percentage = Math.min((value / max) * 100, 100);

  const sizes = {
    sm: 'h-1',
    md: 'h-2',
    lg: 'h-3',
  };

  const colors = {
    blue: 'bg-blue-600',
    green: 'bg-green-600',
    yellow: 'bg-yellow-500',
    red: 'bg-red-600',
  };

  return (
    <div>
      {showValue && (
        <div className="flex justify-between mb-1">
          <span className="text-sm text-gray-500">
            {Math.round(percentage)}%
          </span>
        </div>
      )}
      <div className={`w-full bg-gray-200 rounded-full ${sizes[size]} overflow-hidden`}>
        <div
          className={`${colors[color]} ${sizes[size]} rounded-full transition-all duration-300`}
          style={{ width: `${percentage}%` }}
        />
      </div>
    </div>
  );
};
```

**Step 5: 创建 src/components/settings/ParameterSlider.tsx**

```typescript
import React from 'react';

interface ParameterSliderProps {
  label: string;
  description?: string;
  value: number;
  min: number;
  max: number;
  step: number;
  onChange: (value: number) => void;
  className?: string;
}

export const ParameterSlider: React.FC<ParameterSliderProps> = ({
  label,
  description,
  value,
  min,
  max,
  step,
  onChange,
  className = '',
}) => {
  return (
    <div className={className}>
      <div className="flex justify-between mb-1">
        <label className="block text-sm font-medium text-gray-700">
          {label}
        </label>
        <span className="text-sm text-gray-500">{value}</span>
      </div>
      {description && (
        <p className="text-xs text-gray-500 mb-2">{description}</p>
      )}
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(parseFloat(e.target.value))}
        className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-blue-600"
      />
    </div>
  );
};
```

**Step 6: 创建 src/components/settings/ModelSelector.tsx**

```typescript
import React from 'react';
import { Select } from '@/components/common/Select';
import type { ModelProvider } from '@/types';

interface ModelSelectorProps {
  label: string;
  provider: ModelProvider;
  onProviderChange: (provider: ModelProvider) => void;
  className?: string;
}

export const ModelSelector: React.FC<ModelSelectorProps> = ({
  label,
  provider,
  onProviderChange,
  className = '',
}) => {
  const options = [
    { value: 'deepseek', label: 'DeepSeek（推理能力强）' },
    { value: 'qwen', label: 'Qwen（综合均衡）' },
  ];

  return (
    <div className={className}>
      <Select
        label={label}
        options={options}
        value={provider}
        onChange={(v) => onProviderChange(v as ModelProvider)}
      />
    </div>
  );
};
```

**Step 7: 提交**

```bash
git add src/components/common/ src/components/settings/
git commit -m "feat: 实现基础 UI 组件"
```

---

## Task 10: 实现布局组件

**目标**: 创建应用布局结构

**Files:**
- Create: `src/components/layout/MainLayout.tsx` - 主布局
- Create: `src/components/layout/Sidebar.tsx` - 侧边栏
- Create: `src/components/layout/Header.tsx` - 页面头部

**Step 1: 创建 src/components/layout/MainLayout.tsx**

```typescript
import React from 'react';
import { Sidebar } from './Sidebar';

interface MainLayoutProps {
  children: React.ReactNode;
}

export const MainLayout: React.FC<MainLayoutProps> = ({ children }) => {
  return (
    <div className="min-h-screen bg-gray-50">
      <Sidebar />
      <main className="ml-64 min-h-screen">
        <div className="p-6">{children}</div>
      </main>
    </div>
  );
};
```

**Step 2: 创建 src/components/layout/Sidebar.tsx**

```typescript
import React from 'react';
import { useHistoryStore } from '@/stores';
import { formatTime } from '@/utils';
import { Card } from '@/components/common/Card';

export const Sidebar: React.FC = () => {
  const { records } = useHistoryStore();

  return (
    <aside className="fixed left-0 top-0 w-64 h-screen bg-white border-r border-gray-200 overflow-y-auto">
      <div className="p-4 border-b border-gray-200">
        <h1 className="text-lg font-bold text-gray-900">法律审查助手</h1>
        <p className="text-sm text-gray-500 mt-1">智能文档审查系统</p>
      </div>

      <div className="p-4">
        <h2 className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-3">
          审查历史
        </h2>

        {records.length === 0 ? (
          <p className="text-sm text-gray-400 text-center py-4">
            暂无历史记录
          </p>
        ) : (
          <div className="space-y-2">
            {records.slice(0, 10).map((record) => (
              <Card key={record.id} padding="sm" className="cursor-pointer hover:bg-gray-50 transition-colors">
                <div className="text-sm font-medium text-gray-900 truncate">
                  {record.fileName}
                </div>
                <div className="text-xs text-gray-500 mt-1">
                  {record.reviewType === 'contract' ? '合同审查' : '政策审查'}
                </div>
                <div className="text-xs text-gray-400 mt-1">
                  {formatTime(record.createdAt)}
                </div>
              </Card>
            ))}
          </div>
        )}
      </div>
    </aside>
  );
};
```

**Step 3: 创建 src/components/layout/Header.tsx**

```typescript
import React from 'react';

interface HeaderProps {
  title: string;
  subtitle?: string;
}

export const Header: React.FC<HeaderProps> = ({ title, subtitle }) => {
  return (
    <header className="mb-6">
      <h1 className="text-2xl font-bold text-gray-900">{title}</h1>
      {subtitle && <p className="text-gray-500 mt-1">{subtitle}</p>}
    </header>
  );
};
```

**Step 4: 提交**

```bash
git add src/components/layout/
git commit -m "feat: 实现布局组件"
```

---

## Task 11: 实现上传组件

**目标**: 创建文件上传和配置组件

**Files:**
- Create: `src/components/upload/FileUploader.tsx` - 文件上传器
- Create: `src/components/upload/UploadConfig.tsx` - 上传配置

**Step 1: 创建 src/components/upload/FileUploader.tsx**

```typescript
import React, { useCallback, useRef } from 'react';
import { formatFileSize, isValidFileType } from '@/utils';
import { FILE_LIMITS } from '@/constants';
import { Card } from '@/components/common/Card';
import { Button } from '@/components/common/Button';

interface FileUploaderProps {
  onFileSelect: (file: File) => void;
  selectedFile: File | null;
}

export const FileUploader: React.FC<FileUploaderProps> = ({
  onFileSelect,
  selectedFile,
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      const file = e.dataTransfer.files[0];
      if (file) processFile(file);
    },
    [onFileSelect]
  );

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) processFile(file);
  };

  const processFile = (file: File) => {
    if (!isValidFileType(file.name)) {
      alert(`不支持的文件格式，仅支持: ${FILE_LIMITS.allowedTypes.join('、')}`);
      return;
    }
    if (file.size > FILE_LIMITS.maxSize) {
      alert(`文件大小超过限制（最大 ${FILE_LIMITS.maxSize / 1024 / 1024}MB）`);
      return;
    }
    onFileSelect(file);
  };

  const handleClearFile = () => {
    onFileSelect(null as any);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  return (
    <Card className="mb-6">
      <div
        onDrop={handleDrop}
        onDragOver={(e) => e.preventDefault()}
        className="border-2 border-dashed border-gray-300 rounded-lg p-8 text-center hover:border-blue-500 transition-colors"
      >
        {selectedFile ? (
          <div>
            <div className="flex items-center justify-center mb-4">
              <svg
                className="w-12 h-12 text-green-500"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
                />
              </svg>
            </div>
            <p className="font-medium text-gray-900">{selectedFile.name}</p>
            <p className="text-sm text-gray-500 mt-1">
              {formatFileSize(selectedFile.size)}
            </p>
            <Button
              variant="ghost"
              size="sm"
              className="mt-4"
              onClick={handleClearFile}
            >
              更换文件
            </Button>
          </div>
        ) : (
          <div>
            <svg
              className="mx-auto w-12 h-12 text-gray-400"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12"
              />
            </svg>
            <p className="mt-4 text-lg font-medium text-gray-900">
              拖拽文件到此处，或点击选择
            </p>
            <p className="text-sm text-gray-500 mt-1">
              支持 {FILE_LIMITS.allowedTypes.join('、')} 格式，最大 {FILE_LIMITS.maxSize / 1024 / 1024}MB
            </p>
            <input
              ref={fileInputRef}
              type="file"
              accept={FILE_LIMITS.allowedTypes.join(',')}
              onChange={handleFileChange}
              className="hidden"
              id="file-input"
            />
            <label htmlFor="file-input">
              <Button variant="secondary" className="mt-4 cursor-pointer" as="span">
                选择文件
              </Button>
            </label>
          </div>
        )}
      </div>
    </Card>
  );
};
```

**Step 2: 创建 src/components/upload/UploadConfig.tsx**

```typescript
import React from 'react';
import { Card } from '@/components/common/Card';
import { Select } from '@/components/common/Select';
import { ParameterSlider } from '@/components/settings/ParameterSlider';
import { useConfigStore } from '@/stores';
import type { ReviewType, UserRole, ModelProvider } from '@/types';

interface UploadConfigProps {
  reviewType: ReviewType;
  userRole: UserRole | undefined;
  onReviewTypeChange: (type: ReviewType) => void;
  onUserRoleChange: (role: UserRole | undefined) => void;
}

export const UploadConfig: React.FC<UploadConfigProps> = ({
  reviewType,
  userRole,
  onReviewTypeChange,
  onUserRoleChange,
}) => {
  const { initialConfig, finalConfig, setInitialConfig, setFinalConfig } =
    useConfigStore();

  const modelOptions = [
    { value: 'deepseek', label: 'DeepSeek（推理能力强）' },
    { value: 'qwen', label: 'Qwen（综合均衡）' },
  ];

  return (
    <Card className="mb-6">
      <h2 className="text-lg font-semibold text-gray-900 mb-4">审查配置</h2>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
        <Select
          label="审查类型"
          options={[
            { value: 'contract', label: '合同审查' },
            { value: 'policy', label: '政策审查' },
          ]}
          value={reviewType}
          onChange={(v) => onReviewTypeChange(v as ReviewType)}
        />

        {reviewType === 'contract' && (
          <Select
            label="您的角色（可选）"
            options={[
              { value: '', label: '未指定' },
              { value: 'party-a', label: '甲方' },
              { value: 'party-b', label: '乙方' },
              { value: 'party-c', label: '丙方' },
            ]}
            value={userRole || ''}
            onChange={(v) => onUserRoleChange(v ? (v as UserRole) : undefined)}
          />
        )}
      </div>

      <h3 className="text-sm font-semibold text-gray-700 mb-3">初审模型配置</h3>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
        <Select
          label="选择模型"
          options={modelOptions}
          value={initialConfig.provider}
          onChange={(v) =>
            setInitialConfig({ ...initialConfig, provider: v as ModelProvider })
          }
        />
        <ParameterSlider
          label="Temperature"
          description="控制输出随机性：低值更保守，高值更创新"
          value={initialConfig.temperature}
          min={0}
          max={2}
          step={0.1}
          onChange={(v) =>
            setInitialConfig({ ...initialConfig, temperature: v })
          }
        />
      </div>

      <h3 className="text-sm font-semibold text-gray-700 mb-3">复审模型配置</h3>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Select
          label="选择模型"
          options={modelOptions}
          value={finalConfig.provider}
          onChange={(v) =>
            setFinalConfig({ ...finalConfig, provider: v as ModelProvider })
          }
        />
        <ParameterSlider
          label="Temperature"
          description="控制输出随机性：低值更保守，高值更创新"
          value={finalConfig.temperature}
          min={0}
          max={2}
          step={0.1}
          onChange={(v) => setFinalConfig({ ...finalConfig, temperature: v })}
        />
      </div>
    </Card>
  );
};
```

**Step 3: 提交**

```bash
git add src/components/upload/
git commit -m "feat: 实现上传组件"
```

---

## Task 12: 实现审查进度和结果组件

**目标**: 创建审查进度显示和结果展示组件

**Files:**
- Create: `src/components/review/ReviewProgress.tsx` - 审查进度
- Create: `src/components/review/MarkdownRenderer.tsx` - Markdown 渲染器
- Create: `src/components/review/ReviewResult.tsx` - 审查结果

**Step 1: 创建 src/components/review/ReviewProgress.tsx**

```typescript
import React from 'react';
import { Progress } from '@/components/common/Progress';
import { Card } from '@/components/common/Card';
import { useReviewStore } from '@/stores';

export const ReviewProgress: React.FC = () => {
  const { status, streamingContent } = useReviewStore();

  const steps = [
    { key: 'parsing', label: '文档解析中...' },
    { key: 'initial', label: '初审中...' },
    { key: 'final', label: '复审中...' },
  ];

  const currentStepIndex = steps.findIndex((s) => s.key === status);

  return (
    <Card>
      <h2 className="text-lg font-semibold text-gray-900 mb-4">审查进度</h2>

      <div className="space-y-4">
        {steps.map((step, index) => (
          <div key={step.key} className="flex items-center gap-4">
            <div
              className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium ${
                index < currentStepIndex
                  ? 'bg-green-100 text-green-700'
                  : index === currentStepIndex
                  ? 'bg-blue-100 text-blue-700'
                  : 'bg-gray-100 text-gray-400'
              }`}
            >
              {index < currentStepIndex ? '✓' : index + 1}
            </div>
            <span
              className={
                index === currentStepIndex
                  ? 'text-blue-600 font-medium'
                  : 'text-gray-400'
              }
            >
              {step.label}
            </span>
          </div>
        ))}
      </div>

      {status !== 'idle' && status !== 'error' && (
        <div className="mt-6">
          <Progress
            value={currentStepIndex + 1}
            max={3}
            color="blue"
          />
        </div>
      )}

      {streamingContent && (
        <div className="mt-6 p-4 bg-gray-50 rounded-lg max-h-64 overflow-y-auto">
          <p className="text-sm text-gray-600 whitespace-pre-wrap font-mono">
            {streamingContent}
          </p>
        </div>
      )}
    </Card>
  );
};
```

**Step 2: 创建 src/components/review/MarkdownRenderer.tsx**

```typescript
import React from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';

interface MarkdownRendererProps {
  content: string;
}

export const MarkdownRenderer: React.FC<MarkdownRendererProps> = ({
  content,
}) => {
  return (
    <div className="prose prose-blue max-w-none">
      <ReactMarkdown remarkPlugins={[remarkGfm]}>{content}</ReactMarkdown>
    </div>
  );
};
```

**Step 3: 创建 src/components/review/ReviewResult.tsx**

```typescript
import React, { useState } from 'react';
import { Card } from '@/components/common/Card';
import { Button } from '@/components/common/Button';
import { MarkdownRenderer } from './MarkdownRenderer';
import { useReviewStore, useHistoryStore } from '@/stores';
import { formatTime } from '@/utils';

export const ReviewResult: React.FC = () => {
  const { currentRecord, reset } = useReviewStore();
  const { getRecord } = useHistoryStore();
  const [showInitial, setShowInitial] = useState(true);
  const [showFinal, setShowFinal] = useState(true);

  if (!currentRecord) return null;

  const record = getRecord(currentRecord.id);
  if (!record) return null;

  const handleCopyResult = () => {
    const text = `## ${record.fileName}\n\n### 初审结果\n${record.initialResult}\n\n### 复审结果\n${record.finalResult}`;
    navigator.clipboard.writeText(text);
    alert('已复制到剪贴板');
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-bold text-gray-900">{record.fileName}</h2>
          <p className="text-sm text-gray-500 mt-1">
            {formatTime(record.createdAt)} ·{' '}
            {record.reviewType === 'contract' ? '合同审查' : '政策审查'}
          </p>
        </div>
        <div className="flex gap-3">
          <Button variant="secondary" onClick={reset}>
            重新审查
          </Button>
          <Button onClick={handleCopyResult}>复制结果</Button>
        </div>
      </div>

      {record.initialResult && (
        <Card>
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-gray-900">初审意见</h3>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setShowInitial(!showInitial)}
            >
              {showInitial ? '收起' : '展开'}
            </Button>
          </div>
          {showInitial && <MarkdownRenderer content={record.initialResult} />}
        </Card>
      )}

      {record.finalResult && (
        <Card>
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-gray-900">复审意见</h3>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setShowFinal(!showFinal)}
            >
              {showFinal ? '收起' : '展开'}
            </Button>
          </div>
          {showFinal && <MarkdownRenderer content={record.finalResult} />}
        </Card>
      )}
    </div>
  );
};
```

**Step 4: 验证 UI 组件**

```cmd
pnpm typecheck
```

**Step 5: 提交**

```bash
git add src/components/review/
git commit -m "feat: 实现审查进度和结果组件"
```

---

## Task 13: 实现页面组件

**目标**: 创建首页、审查进度页和结果页

**Files:**
- Create: `src/pages/Home.tsx` - 首页
- Create: `src/pages/Review.tsx` - 审查进度页
- Create: `src/pages/Result.tsx` - 结果页

**Step 1: 创建 src/pages/Home.tsx**

```typescript
import React, { useState } from 'react';
import { FileUploader } from '@/components/upload/FileUploader';
import { UploadConfig } from '@/components/upload/UploadConfig';
import { Header } from '@/components/layout/Header';
import { Button } from '@/components/common/Button';
import { useReviewFlow } from '@/hooks';
import { useReviewStore } from '@/stores';
import type { ReviewType, UserRole } from '@/types';

export const Home: React.FC = () => {
  const [file, setFile] = useState<File | null>(null);
  const [reviewType, setReviewType] = useState<ReviewType>('contract');
  const [userRole, setUserRole] = useState<UserRole | undefined>();

  const { startReview, parseMutation, initialMutation, finalMutation } =
    useReviewFlow();
  const { status } = useReviewStore();

  const isLoading =
    parseMutation.isPending ||
    initialMutation.isPending ||
    finalMutation.isPending;

  const handleStartReview = () => {
    if (!file) {
      alert('请先上传文件');
      return;
    }
    if (reviewType === 'contract' && !userRole) {
      const confirmed = confirm('未选择角色，是否继续？');
      if (!confirmed) return;
    }
    startReview(file, reviewType, userRole);
  };

  return (
    <div className="max-w-3xl mx-auto">
      <Header
        title="法律文档审查"
        subtitle="上传文档，选择审查类型，开始智能审查"
      />

      <FileUploader selectedFile={file} onFileSelect={setFile} />

      {file && (
        <>
          <UploadConfig
            reviewType={reviewType}
            userRole={userRole}
            onReviewTypeChange={setReviewType}
            onUserRoleChange={setUserRole}
          />
          <div className="flex justify-end">
            <Button
              size="lg"
              onClick={handleStartReview}
              loading={isLoading}
              disabled={isLoading}
            >
              {isLoading ? '审查中...' : '开始审查'}
            </Button>
          </div>
        </>
      )}
    </div>
  );
};
```

**Step 2: 创建 src/pages/Review.tsx**

```typescript
import React from 'react';
import { ReviewProgress } from '@/components/review/ReviewProgress';
import { Header } from '@/components/layout/Header';
import { useReviewStore } from '@/stores';
import { Button } from '@/components/common/Button';

export const Review: React.FC = () => {
  const { error, reset } = useReviewStore();

  return (
    <div className="max-w-2xl mx-auto">
      <Header
        title="文档审查中"
        subtitle="请稍候，AI 正在对您的文档进行专业审查"
      />
      <ReviewProgress />
      {error && (
        <div className="mt-6 p-4 bg-red-50 border border-red-200 rounded-lg">
          <div className="flex items-start justify-between">
            <div>
              <h3 className="text-red-800 font-medium">审查出错</h3>
              <p className="text-red-600 text-sm mt-1">{error.message}</p>
            </div>
            <Button variant="ghost" size="sm" onClick={reset}>
              返回
            </Button>
          </div>
        </div>
      )}
    </div>
  );
};
```

**Step 3: 创建 src/pages/Result.tsx**

```typescript
import React from 'react';
import { ReviewResult } from '@/components/review/ReviewResult';
import { Header } from '@/components/layout/Header';

export const Result: React.FC = () => {
  return (
    <div className="max-w-4xl mx-auto">
      <Header title="审查结果" subtitle="以下是 AI 对您文档的审查意见" />
      <ReviewResult />
    </div>
  );
};
```

**Step 4: 提交**

```bash
git add src/pages/
git commit -m "feat: 实现页面组件"
```

---

## Task 14: 实现应用入口

**目标**: 创建应用入口和路由逻辑

**Files:**
- Create: `src/App.tsx` - 应用主组件
- Create: `src/main.tsx` - 应用入口
- Create: `index.html` - HTML 模板

**Step 1: 创建 src/App.tsx**

```typescript
import React from 'react';
import { QueryClientProvider } from '@tanstack/react-query';
import { queryClient } from '@/query';
import { useReviewStore } from '@/stores';
import { MainLayout } from '@/components/layout/MainLayout';
import { Home } from '@/pages/Home';
import { Review } from '@/pages/Review';
import { Result } from '@/pages/Result';

function AppContent() {
  const { status } = useReviewStore();

  const getPage = () => {
    switch (status) {
      case 'parsing':
      case 'initial':
      case 'final':
        return <Review />;
      case 'completed':
        return <Result />;
      case 'error':
        return <Review />;
      default:
        return <Home />;
    }
  };

  return <MainLayout>{getPage()}</MainLayout>;
}

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <AppContent />
    </QueryClientProvider>
  );
}
```

**Step 2: 创建 src/main.tsx**

```typescript
import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import './index.css';

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
```

**Step 3: 创建 index.html**

```html
<!DOCTYPE html>
<html lang="zh-CN">
  <head>
    <meta charset="UTF-8" />
    <link rel="icon" type="image/svg+xml" href="/vite.svg" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>法律审查智能助手</title>
  </head>
  <body>
    <div id="root"></div>
    <script type="module" src="/src/main.tsx"></script>
  </body>
</html>
```

**Step 4: 提交**

```bash
git add src/App.tsx src/main.tsx index.html
git commit -m "feat: 实现应用入口和路由"
```

---

## Task 15: 创建环境变量和文档

**目标**: 创建环境变量模板和项目文档

**Files:**
- Create: `.env.local` - 本地环境变量（不提交）
- Create: `README.md` - 项目说明文档

**Step 1: 创建 .env.local（基于 .env.local.example）**

```bash
# 复制环境变量模板
copy .env.local.example .env.local
```

然后编辑 `.env.local`，填入真实的 API Key：

```bash
# LLM API 配置
VITE_DEEPSEEK_API_KEY=sk-your-actual-deepseek-key
VITE_QWEN_API_KEY=sk-your-actual-qwen-key

# API 基础 URL（可选）
VITE_DEEPSEEK_BASE_URL=https://api.deepseek.com
VITE_QWEN_BASE_URL=https://dashscope.aliyuncs.com/compatible-mode/v1

# 应用配置
VITE_APP_NAME=法律审查智能助手
VITE_APP_VERSION=1.0.0
```

**Step 2: 创建 README.md**

```markdown
# 法律审查智能助手

基于 AI 的法律文档审查系统，通过 LLM 技术辅助用户快速识别合同和政策文件中的法律风险。

## 功能特性

- 📄 文档上传与解析（Word/PDF/TXT/MD）
- 🔍 合同审查（初审 + 复审）
- 📋 政策文件审查（初审 + 复审）
- ⚙️ LLM 模型选择与参数配置（DeepSeek / Qwen）
- 📚 历史记录管理

## 技术栈

- React 18 + TypeScript
- Vite 5
- Tailwind CSS 3.4
- Zustand（状态管理）
- React Query（数据获取）
- mammoth.js（Word 解析）
- pdf.js（PDF 解析）

## 快速开始

### 1. 安装依赖

```bash
pnpm install
```

### 2. 配置环境变量

复制 `.env.local.example` 为 `.env.local`，并填入你的 API Key：

```bash
copy .env.local.example .env.local
```

编辑 `.env.local`：

```bash
VITE_DEEPSEEK_API_KEY=your_deepseek_api_key
VITE_QWEN_API_KEY=your_qwen_api_key
```

### 3. 启动开发服务器

```bash
pnpm dev
```

访问 http://localhost:3000

### 4. 构建生产版本

```bash
pnpm build
```

## 项目结构

```
src/
├── components/      # 可复用组件
│   ├── common/     # 通用基础组件
│   ├── layout/     # 布局组件
│   ├── upload/     # 上传相关组件
│   ├── review/     # 审查结果组件
│   └── settings/   # 设置组件
├── pages/          # 页面组件
├── hooks/          # 业务逻辑 Hooks
├── stores/         # Zustand 状态管理
├── services/       # 服务层
│   ├── llm/       # LLM 服务
│   └── parser/    # 文档解析服务
├── templates/      # 提示词模板
├── types/          # TypeScript 类型
├── utils/          # 工具函数
└── constants/      # 常量定义
```

## 开发命令

```bash
# 启动开发服务器
pnpm dev

# 类型检查
pnpm typecheck

# 代码检查
pnpm lint

# 代码格式化
pnpm format

# 构建生产版本
pnpm build

# 预览生产构建
pnpm preview
```

## 注意事项

- 本项目为纯前端应用，API Key 对最终用户可见
- 建议定位为"用户自备 Key 的本地工具"
- LocalStorage 限制 5-10MB，审查历史仅保留元数据

## 许可证

MIT
```

**Step 3: 提交**

```bash
git add README.md
git commit -m "docs: 添加项目说明文档"
```

**注意**: `.env.local` 文件不应提交到 Git（已在 .gitignore 中配置）

---

## Task 16: 最终验证和测试

**目标**: 验证项目完整性，确保所有功能正常

**Step 1: 完整类型检查**

```cmd
pnpm typecheck
```

预期输出：无类型错误

**Step 2: 代码检查**

```cmd
pnpm lint
```

预期输出：无 ESLint 错误

**Step 3: 启动开发服务器**

```cmd
pnpm dev
```

预期结果：
- ✅ 服务器启动成功
- ✅ 浏览器自动打开 http://localhost:3000
- ✅ 页面正常渲染，无控制台错误

**Step 4: 功能测试清单**

手动测试以下功能：

1. **文件上传**
   - [ ] 拖拽上传文件
   - [ ] 点击选择文件
   - [ ] 文件类型验证
   - [ ] 文件大小验证
   - [ ] 更换文件功能

2. **审查配置**
   - [ ] 切换审查类型（合同/政策）
   - [ ] 选择用户角色（合同审查）
   - [ ] 调整初审模型参数
   - [ ] 调整复审模型参数

3. **审查流程**
   - [ ] 开始审查按钮
   - [ ] 文档解析进度显示
   - [ ] 初审进度显示
   - [ ] 复审进度显示
   - [ ] 流式内容实时显示

4. **结果展示**
   - [ ] 初审结果展示
   - [ ] 复审结果展示
   - [ ] Markdown 渲染正确
   - [ ] 展开/收起功能
   - [ ] 复制结果功能
   - [ ] 重新审查功能

5. **历史记录**
   - [ ] 侧边栏显示历史记录
   - [ ] 记录信息完整（文件名、类型、时间）
   - [ ] 最多显示 10 条记录

**Step 5: 构建生产版本**

```cmd
pnpm build
```

预期结果：
- ✅ 构建成功，无错误
- ✅ 生成 `dist/` 目录
- ✅ 包含所有静态资源

**Step 6: 预览生产构建**

```cmd
pnpm preview
```

预期结果：
- ✅ 预览服务器启动成功
- ✅ 生产版本功能正常

**Step 7: 最终提交**

```bash
git add .
git commit -m "chore: 完成 MVP 开发，通过所有验证"
git tag v1.0.0
```

---

## 🎉 MVP 开发完成

恭喜！你已经完成了法律审查智能助手的 MVP 开发。

### 已实现功能

✅ 文档上传与解析（Word/PDF/TXT/MD）  
✅ 合同审查（初审 + 复审）  
✅ 政策文件审查（初审 + 复审）  
✅ LLM 模型选择与参数配置  
✅ 历史记录管理  
✅ 流式响应实时显示  
✅ Markdown 结果渲染  

### 下一步计划

1. **性能优化**
   - 添加代码分割
   - 优化首屏加载
   - 添加 Service Worker

2. **功能增强**
   - 导出审查结果为 PDF/Word
   - 添加深色模式
   - 支持批量审查
   - 添加审查模板管理

3. **用户体验**
   - 添加审查过程可中断
   - 优化错误提示
   - 添加操作引导
   - 支持键盘快捷键

4. **测试覆盖**
   - 添加单元测试
   - 添加集成测试
   - 添加 E2E 测试

---

**计划版本**: v2.0（修正版）  
**创建日期**: 2026-02-04  
**任务总数**: 16  
**预计工时**: 16-20 小时
