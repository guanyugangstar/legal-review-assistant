# 法律审查智能助手 - 技术设计文档

**文档版本**: 2.0
**最后更新**: 2026-02-03
**基于 PRD**: 2.0
**基于设计文档**: 2.0

---

## 目录

1. [技术栈选择](#1-技术栈选择)
2. [分层架构](#2-分层架构)
3. [项目结构](#3-项目结构)
4. [数据模型](#4-数据模型)
5. [关键技术点](#5-关键技术点)
6. [部署方案](#6-部署方案)
7. [质量检查清单](#7-质量检查清单)

---

## 1. 技术栈选择

### 1.1 核心技术选型

| 技术 | 版本 | 选择理由 |
|------|------|----------|
| **React** | 18.x | 成熟的组件化框架，生态丰富，支持并发特性 |
| **TypeScript** | 5.x | 静态类型检查，提高代码质量和可维护性 |
| **Vite** | 5.x | 快速的开发服务器，优化的生产构建，原生 ESM 支持 |
| **Tailwind CSS** | 3.4.x | 实用优先的 CSS 框架，快速构建响应式 UI |

### 1.2 状态管理选型

| 技术 | 用途 | 选择理由 |
|------|------|----------|
| **React Query** | 服务端状态管理 | 自动缓存、重试、同步，专为异步数据设计 |
| **Zustand** | 客户端全局状态、流式输出处理 | 轻量级，无样板代码，支持中间件 |

| 层级 | 技术选择 | 说明 |
|------|---------|------|
| **前端框架** | React 18 + TypeScript | 现代化组件化开发，类型安全 |
| **构建工具** | Vite 5 | 快速热更新，优化构建输出 |
| **样式方案** | Tailwind CSS 3.4 | 原子化 CSS，快速响应式布局 |
| **状态管理** | React Query (TanStack Query)+Zustand | 服务端+客户端状态管理 |
| **本地存储** | LocalStorage | 轻量级配置和历史记录持久化 |
| **文档解析** | mammoth.js + pdf.js | Word 和 PDF 客户端解析 |
| **Markdown 渲染** | react-markdown + remark-gfm | 审查报告渲染 |
| **LLM 服务** | DeepSeek API / Qwen 3-Max API | 合同/政策审查推理 |
| **时间处理** | date-fns | 时间格式化、ID 生成、报告编号 |
| **包管理** | pnpm | 高效的磁盘利用、安装速度更快 |

### 技术选型理由

**为何选择 pnpm：**
- **磁盘效率**：全局存储依赖，多个项目共享同一版本只存一份
- **安装速度**：比 npm/yarn 快 2-3 倍，特别适合 CI/CD
- **严格依赖**：默认遵循严格的依赖树，避免幽灵依赖问题
- **与项目规模匹配**：本项目为单应用，pnpm 完全胜任

```bash
# 初始化
pnpm init
# 安装依赖
pnpm add react react-dom
# 开发依赖
pnpm add -D typescript vite
```

**为何选择 date-fns：**
- **轻量模块化**：Tree-shaking 友好，只打包使用到的函数
- **函数式设计**：符合 React 函数组件风格，支持链式调用
- **TypeScript 原生**：完整的类型定义，无需额外声明文件
- **中文本地化**：完善的 zhCN 语言包，支持中文日期格式化

```typescript
// 使用示例
import { format, parseISO } from 'date-fns';
import { zhCN } from 'date-fns/locale';

// 生成审查报告编号：FX-20240203-0001
export function generateReportNo(sequence: number): string {
  const dateStr = format(new Date(), 'yyyyMMdd');
  return `FX-${dateStr}-${sequence.toString().padStart(4, '0')}`;
}

// 友好时间显示：2024年02月03日 14:30
export function formatFriendlyTime(date: Date | number): string {
  return format(date, 'yyyy年MM月dd日 HH:mm', { locale: zhCN });
}
```

**为何选择纯前端方案：**
- PRD 明确约束"无需后端服务"
- 单用户工具场景，LocalStorage 足够满足数据持久化（去除 IndexedDB 简化架构）
- 减少部署复杂度和运维成本
- 用户文档不上传服务器，隐私性更好

**密钥与部署边界（重要）：**
- 本项目调用第三方 LLM API，需要 API Key。由于是纯前端应用，任何在前端运行时可访问的 Key 都不具备“平台级保密性”
- `VITE_*` 环境变量注入只是在工程层面避免把 Key 写进仓库，不等同于“安全存储密钥”
- 推荐产品定位为“用户自备 Key 的本地/自托管工具”。若未来要做“平台统一付费/统一保护 Key”，必须引入后端或 Serverless 代理层

**为何选择 React + Vite：**
- 类型安全的 TypeScript 支持
- 丰富的生态系统
- Vite 的快速开发体验

**为何选择 Tailwind CSS：**
- 原子化类名，无需编写自定义 CSS
- 内置响应式设计支持
- 与 React 组件化开发契合

---

---

## 2. 分层架构

### 2.1 架构原则

| 层级 | 职责 | 技术 |
|------|------|------|
| **组件层** | UI 渲染，用户交互 | React Components |
| **业务逻辑层** | 组合数据操作，实现完整业务流程 | 自定义 Hooks |
| **状态管理层** | UI 状态、流程状态机、临时数据 | Zustand |
| **数据获取层** | 异步操作状态管理、缓存、重试 | React Query |
| **基础服务层** | 纯技术能力，调用外部 API | Services |

### 2.2 关键原则

1. **Zustand 管理什么**：UI 状态、流程状态机、临时数据（如流式输出内容）
2. **React Query 管理什么**：异步操作的 loading/error 状态、重试策略、缓存
3. **Services 做什么**：纯技术能力，直接调用外部 API，无 React 依赖

### 2.3 数据流向图

```
用户操作
  ↓
组件调用 hooks/useReviewFlow.ts（业务逻辑层）
  ↓
  ├── 更新 Zustand 状态（status/streamingContent）
  │
  ├── 调用 React Query mutation（管理 loading/error）
  │     ↓
  │     调用 services/（纯技术层）
  │     ↓
  │     返回结果
  │
  └── 更新 Zustand 状态（completed）
  ↓
组件响应状态变化，重新渲染
```

---

## 3. 项目结构

```
censor-assistant/                 # 项目根目录
├── public/                       # 静态资源
│   └── favicon.ico
├── src/                          # 源代码
│   ├── components/               # 可复用组件
│   │   ├── common/               # 通用基础组件
│   │   │   ├── Button.tsx        # 按钮组件
│   │   │   ├── Card.tsx          # 卡片容器
│   │   │   ├── Progress.tsx      # 进度条
│   │   │   └── Select.tsx        # 下拉选择
│   │   ├── layout/               # 布局组件
│   │   │   ├── Sidebar.tsx       # 侧边栏（历史记录）
│   │   │   ├── Header.tsx        # 顶部导航
│   │   │   └── MainLayout.tsx    # 主布局容器
│   │   ├── upload/               # 上传相关组件
│   │   │   ├── FileUploader.tsx  # 文件上传区域
│   │   │   └── UploadConfig.tsx  # 上传配置（角色/类型/模型）
│   │   ├── review/               # 审查结果组件
│   │   │   ├── ReviewProgress.tsx    # 审查进度展示
│   │   │   ├── ReviewResult.tsx      # 审查结果卡片
│   │   │   └── MarkdownRenderer.tsx      # Markdown 渲染器
│   │   └── settings/             # 设置组件
│   │       ├── ModelSelector.tsx     # 模型选择器
│   │       └── ParameterSlider.tsx   # 参数滑块
│   ├── pages/                    # 页面组件
│   │   ├── Home.tsx              # 首页（包含上传表单）
│   │   ├── Review.tsx            # 审查进度页
│   │   └── Result.tsx            # 审查结果页
│   ├── query/                    # React Query 配置（数据获取层）
│   │   ├── client.ts             # QueryClient 实例
│   │   ├── keys.ts               # QueryKey 常量
│   │   └── index.ts              # 统一导出
│   ├── stores/                   # Zustand 状态管理（状态管理层）
│   │   ├── reviewStore.ts        # 审查流程状态
│   │   ├── historyStore.ts       # 历史记录状态
│   │   ├── configStore.ts        # 应用配置状态
│   │   └── index.ts              # 统一导出
│   ├── hooks/                    # 业务逻辑 Hooks（业务逻辑层）
│   │   ├── useReviewFlow.ts      # 核心：串联审查流程
│   │   ├── useParseDocument.ts   # 文档解析
│   │   ├── useInitialReview.ts   # 初审
│   │   ├── useFinalReview.ts     # 复审
│   │   ├── useAddHistory.ts      # 添加到历史记录
│   │   └── index.ts              # 统一导出
│   ├── services/                 # 纯技术能力服务层
│   │   ├── llm/                  # LLM 相关服务
│   │   │   ├── index.ts          # generateStream 统一接口
│   │   │   ├── deepseek.ts       # DeepSeek API 实现
│   │   │   └── qwen.ts           # Qwen API 实现
│   │   └── parser/               # 文档解析服务
│   │       ├── index.ts          # parseDocument 统一接口
│   │       ├── word.ts           # Word 文档解析
│   │       ├── pdf.ts            # PDF 解析
│   │       └── text.ts           # 文本解析
│   ├── templates/                # 提示词模板
│   │   └── prompts/              # 提示词目录
│   │       ├── contract-initial.md   # 合同初审提示词
│   │       ├── contract-final.md     # 合同复审提示词
│   │       ├── policy-initial.md   # 政策初审提示词
│   │       ├── policy-final.md     # 政策复审提示词
│   │       └── index.ts              # 提示词导出
│   ├── types/                    # TypeScript 类型定义
│   │   ├── index.ts              # 统一导出
│   │   ├── review.ts             # 审查相关类型
│   │   ├── llm.ts                # LLM 相关类型
│   │   ├── document.ts           # 文档相关类型
│   │   └── config.ts             # 配置相关类型
│   ├── utils/                    # 工具函数
│   │   ├── index.ts              # 统一导出
│   │   ├── helpers.ts            # 通用辅助函数
│   │   ├── promptBuilder.ts      # 提示词构建工具
│   │   ├── fileValidator.ts      # 文件验证工具
│   │   └── markdownFormatter.ts  # Markdown 格式化
│   ├── constants/                # 常量定义
│   │   ├── index.ts              # 统一导出
│   │   ├── models.ts             # 模型相关常量
│   │   ├── review.ts             # 审查相关常量
│   │   └── config.ts             # 配置默认值
│   ├── App.tsx                   # 应用根组件
│   ├── main.tsx                  # 应用入口
│   └── index.css                 # 全局样式
├── index.html                    # HTML 模板
├── vite.config.ts              # Vite 配置
├── tailwind.config.js            # Tailwind 配置
├── tsconfig.json                 # TypeScript 配置
├── package.json                  # 依赖管理
└── README.md                     # 项目说明
```

---

## 4. 数据模型

### 4.1 审查记录 (ReviewRecord)

```typescript
interface ReviewRecord {
  // 基础信息
  id: string;                    // UUID，唯一标识
  createdAt: number;             // 创建时间戳
  updatedAt: number;             // 更新时间戳

  // 输入信息
  fileName: string;              // 原始文件名
  fileType: 'docx' | 'pdf' | 'txt' | 'md';
  reviewType: 'contract' | 'policy';
  userRole?: 'party-a' | 'party-b' | 'party-c';  // 合同角色

  // 模型配置
  initialConfig: ModelConfig;
  finalConfig: ModelConfig;

  // 解析内容（可能较大，不建议放入 LocalStorage）
  parsedContent?: string;

  // 审查结果（简化后使用字符串存储原始输出）
  initialResult?: string;
  finalResult?: string;

  // 状态
  status: 'idle' | 'parsing' | 'initial' | 'final' | 'completed' | 'error';
  error?: ReviewError;
}

// 模型配置
type ModelProvider = 'deepseek' | 'qwen';

interface ModelConfig {
  provider: ModelProvider;
  modelId: string;
  temperature: number; // 0.0 - 2.0
  topP: number; // 0.0 - 1.0
  maxTokens: number;
  enableThinking?: boolean;
}

// 审查错误
interface ReviewError {
  type: 'parse' | 'llm' | 'network' | 'unknown';
  message: string;
  recoverable: boolean;
}
```

### 3.2 初审结果 (InitialReviewResult)

```typescript
interface InitialReviewResult {
  // 元信息
  generatedAt: number;
  provider: ModelProvider;
  modelId: string;
  duration: number;      // 生成耗时（毫秒）

  // 结构化内容
  summary: string;        // 总体评价摘要
  issues: ReviewIssue[];  // 问题列表
  suggestions: Suggestion[];  // 优化建议

  // 原始输出（用于复审参考）
  rawContent: string;
}

interface ReviewIssue {
  id: string;
  severity: 'high' | 'medium' | 'low';
  category: string;       // 如"主体资格"、"条款完整性"等
  title: string;          // 问题标题
  description: string;    // 详细描述
  location?: string;     // 在文档中的位置引用
  legalBasis?: string;   // 法律依据引用
}

interface Suggestion {
  id: string;
  relatedIssueId?: string;  // 关联的问题 ID
  title: string;
  content: string;          // 具体修改建议
  example?: string;          // 修改示例
}
```

### 3.3 复审结果 (FinalReviewResult)

```typescript
interface FinalReviewResult {
  // 元信息
  generatedAt: number;
  provider: ModelProvider;
  modelId: string;
  duration: number;

  // 复审评价
  evaluation: ReviewEvaluation;

  // 结构化内容
  confirmedIssues: ConfirmedIssue[];    // 认可的初审意见
  correctedIssues: CorrectedIssue[];  // 修正/补充的意见
  missedIssues: MissedIssue[];         // 初审遗漏的风险点

  // 原始输出
  rawContent: string;
}

interface ReviewEvaluation {
  accuracy: number;      // 准确性评分 1-5
  completeness: number;  // 全面性评分 1-5
  compliance: number;    // 合规性评分 1-5
  reasonableness: number;// 建议合理性评分 1-5
  summary: string;        // 综合评价摘要
}

interface ConfirmedIssue {
  originalIssueId: string;
  confirmation: string;   // 认可理由
}

interface CorrectedIssue {
  originalIssueId?: string;
  correction: string;    // 修正内容
  reason: string;        // 修正理由
}

interface MissedIssue {
  severity: 'high' | 'medium' | 'low';
  title: string;
  description: string;
  legalBasis?: string;
}
```

### 3.4 应用配置 (AppConfig)

```typescript
interface AppConfig {
  // 版本信息
  version: string;

  // 默认模型配置
  defaultInitialConfig: ModelConfig;
  defaultFinalConfig: ModelConfig;

  // 预设参数方案
  parameterPresets: {
    strict: ModelConfig;    // 严格模式
    standard: ModelConfig;  // 标准模式
    relaxed: ModelConfig;   // 宽松模式
  };

  // API 配置
  api: {
    deepseekBaseUrl: string;
    qwenBaseUrl: string;
    persistApiKeys: boolean;
  };

  // 界面配置
  ui: {
    theme: 'light' | 'dark' | 'system';
    sidebarCollapsed: boolean;
    language: 'zh-CN';
  };

  // 功能开关
  features: {
    agentEnabled: boolean;      // V2+ Agent 功能开关
    batchReviewEnabled: boolean;// V2+ 批量审查
    exportEnabled: boolean;     // V2+ 导出功能
  };
}
```

---

## 5. 关键技术点

### 5.1 文档解析技术

**实现方案：**
- Word 文档 (.docx) 使用 `mammoth.js` 转换为纯文本
- PDF 文档使用 `pdf.js` 提取文本内容
- 文本文件 (.txt/.md) 直接读取

**选型理由：**
- mammoth.js 和 pdf.js 都是成熟的开源库，浏览器端即可运行
- 无需上传文件到服务器，保护用户隐私
- 支持流式处理大文件（最大 15MB）

**关键约束：**
- 复杂 PDF（扫描件、图片嵌入）可能解析不完整
- 超大文件需要分片处理避免内存溢出

---

### 4.2 LLM 服务封装

**实现方案：**

采用分层架构设计，实现统一的 LLM 服务接口，支持多模型动态切换和流式输出。

#### 架构层次

```
services/llm/
├── index.ts          # 统一入口，模型路由
├── types.ts          # 共享类型定义
├── base.ts           # 基础接口和工具函数
├── deepseek.ts       # DeepSeek 模型实现
└── qwen.ts           # Qwen 模型实现
```

#### 核心类型定义

```typescript
// services/llm/types.ts

/** 消息角色 */
export type MessageRole = 'system' | 'user' | 'assistant';

/** 消息对象 */
export interface Message {
  role: MessageRole;
  content: string;
}

/** 生成参数 */
export interface GenerationParameters {
  /** 模型提供商 */
  provider: 'deepseek' | 'qwen';
  /** 温度参数（创造性） */
  temperature: number;
  /** 最大 token 数 */
  maxTokens: number;
  /** 是否启用思考模式（仅 DeepSeek） */
  enableThinking?: boolean;
}

/** 流式响应处理器 */
export type StreamChunkHandler = (chunk: string) => void;

/** LLM 服务错误 */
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

#### 统一入口与模型路由

```typescript
// services/llm/index.ts
import { generateStream as deepseekGenerateStream } from './deepseek';
import { generateStream as qwenGenerateStream } from './qwen';
import { Message, GenerationParameters, StreamChunkHandler } from './types';

/**
 * 统一的流式生成入口
 * 根据 parameters.provider 自动路由到对应的模型实现
 */
export const generateStream = async (
  messages: Message[],
  parameters: GenerationParameters,
  onChunk?: StreamChunkHandler
): Promise<AsyncIterable<string>> => {
  const provider = parameters.provider || 'deepseek';

  if (provider === 'qwen') {
    return qwenGenerateStream(messages, parameters, onChunk);
  }

  return deepseekGenerateStream(messages, parameters, onChunk);
};

// 统一导出
export * from './types';
```

#### DeepSeek 实现参考

```typescript
// services/llm/deepseek.ts
import { GenerationParameters, Message, StreamChunkHandler, LLMServiceError } from './types';

const API_CONFIG = {
  BASE_URL: 'https://api.deepseek.com',
  ENDPOINT: '/chat/completions',
  API_KEY: import.meta.env.VITE_DEEPSEEK_API_KEY,
};

/**
 * DeepSeek 流式生成实现
 * 支持标准对话和推理模式（deepseek-reasoner）
 * 文档参考：https://api-docs.deepseek.com/zh-cn/api/create-chat-completion
 */
export const generateStream = async (
  messages: Message[],
  parameters: GenerationParameters,
  onChunk?: StreamChunkHandler
): Promise<AsyncIterable<string>> => {
  // API Key 校验
  if (!API_CONFIG.API_KEY) {
    throw new LLMServiceError(
      'DeepSeek API Key 未配置，请在 .env.local 中设置 VITE_DEEPSEEK_API_KEY',
      'API_KEY_MISSING'
    );
  }

  // 构建请求体
  const requestBody = {
    model: parameters.enableThinking ? 'deepseek-reasoner' : 'deepseek-chat',
    messages,
    stream: true,
    temperature: parameters.temperature,
    // 对于推理模型，max_tokens 包含思考链(CoT)和最终回答
    // 建议设置较大的 max_tokens (如 8k) 防止思考过程过长导致截断
    max_tokens: parameters.maxTokens,
  };

  // 发起请求
  const response = await fetch(`${API_CONFIG.BASE_URL}${API_CONFIG.ENDPOINT}`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${API_CONFIG.API_KEY}`,
      'Content-Type': 'application/json',
      Accept: 'application/json',
    },
    body: JSON.stringify(requestBody),
  });

  if (!response.ok) {
    throw new LLMServiceError(
      `DeepSeek API 错误: ${response.status} ${response.statusText}`,
      'API_ERROR'
    );
  }

  if (!response.body) {
    throw new LLMServiceError('响应体为空', 'INVALID_RESPONSE');
  }

  return processStreamResponse(response.body, onChunk);
};

/**
 * 处理 SSE 流式响应
 * DeepSeek 返回 Server-Sent Events 格式，每行以 "data: " 开头
 */
const processStreamResponse = async function* (
  body: ReadableStream<Uint8Array>,
  onChunk?: StreamChunkHandler
): AsyncIterable<string> {
  const reader = body.getReader();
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
            const thinkingChunk = `【思考】${reasoningContent}`;
            onChunk?.(thinkingChunk);
            yield thinkingChunk;
          }

          if (content) {
            onChunk?.(content);
            yield content;
          }
        } catch {
          // 忽略解析失败的行，继续读取后续数据
        }
      }
    }
  } finally {
    reader.releaseLock();
  }
};
```

#### 选型理由

1. **统一接口**：通过 `generateStream` 统一入口，业务层无需关心底层模型差异
2. **类型安全**：完整的 TypeScript 类型定义，编译期发现接口不匹配问题
3. **错误处理**：自定义 `LLMServiceError`，支持错误分类和针对性处理
4. **流式输出**：基于 Web Streams API 实现真正的流式处理，支持推理模型（CoT）输出
5. **扩展性**：新增模型只需实现相同接口并在 `index.ts` 添加路由即可

#### 关键约束

- **密钥边界**：环境变量注入仅避免 Key 写入仓库；纯前端场景下，Key 对最终用户仍是可见的，应定位为“用户自备 Key”
- **存储策略**：默认仅保存在内存；如提供“记住 Key”，需明确风险告知，并允许用户随时清除
- **错误分类**：区分 API Key 缺失、API 错误、流错误、无效响应等场景
- **资源释放**：使用 `try...finally` 确保 ReadableStream reader 被正确释放
- **SSE 解析**：严格遵循 Server-Sent Events 格式解析流式数据

#### Qwen API 实现（阿里云百炼）

**API 配置信息：**

```typescript
// services/llm/qwen.ts
const API_CONFIG = {
  // OpenAI 兼容模式 - 华北2（北京）地域
  BASE_URL: 'https://dashscope.aliyuncs.com/compatible-mode/v1',
  ENDPOINT: '/chat/completions',
  API_KEY: import.meta.env.VITE_QWEN_API_KEY,
  
  // 其他可选地域：
  // 新加坡: 'https://dashscope-intl.aliyuncs.com/compatible-mode/v1'
  // 美国: 'https://dashscope-us.aliyuncs.com/compatible-mode/v1'
  // 金融云: 'https://dashscope-finance.aliyuncs.com/compatible-mode/v1'
};
```

**支持的模型列表：**

| 模型名称 | 适用场景 | 上下文长度 | 版本 |
|---------|---------|-----------|------|
| `qwen3-max-2026-01-23` | Qwen3 Max 快照版，支持思考/非思考双模式 | 262K (思考模式81K) | **快照版** |
| `qwen3-max` | Qwen3 Max 稳定版 | 262K | 稳定版 |
| `qwen-plus` | 通用任务、平衡性能 | 1M | 稳定版 |
| `qwen-turbo` | 简单任务、快速响应 | 8K | 稳定版 |
| `qwen-long` | 长文档处理 | 1000万字符 | 稳定版 |
| `qwen-coder-plus` | 代码生成 | 32K-128K | 稳定版 |

> **推荐使用：`qwen3-max-2026-01-23`** - 这是2026年1月发布的Qwen3 Max快照版，相较于之前的版本，有效融合了思考模式与非思考模式，显著提升了模型性能。
>
> **特性：**
> - 思考模式支持 Web 搜索、网页信息提取、代码解释器三项工具
> - 非思考模式适合简单任务，延迟更低
> - 上下文长度 262K (非思考模式), 思考模式输入限制 32K
> - 思维链最长 81,920 tokens

**请求体格式（OpenAI 兼容）：**

```typescript
const requestBody = {
  model: 'qwen3-max-2026-01-23', // Qwen3 Max 快照版，支持思考/非思考双模式
  messages: [
    { role: 'system', content: 'You are a helpful assistant.' },
    { role: 'user', content: '请审查这份合同' }
  ],
  stream: true, // 开启流式输出（必须）
  temperature: parameters.temperature, // 0-2，默认0.7 (Qwen3系列)
  max_tokens: parameters.maxTokens,    // 最大生成token数，最大65,536
  top_p: parameters.topP,              // 0-1，默认0.8
  enable_thinking: true,               // 开启/关闭思考模式（可选，默认false）
  stream_options: {
    include_usage: true // 在最后一个chunk返回token消耗
  }
};
```

**流式输出处理（Qwen3-Max-Thinking）：**

```typescript
/**
 * 处理 SSE 流式响应
 * 阿里云百炼使用 Server-Sent Events 格式
 * 
 * 注意：qwen3-max-2026-01-23 模型在思考模式下：
 * 1. 先返回 reasoning_content（思考过程）
 * 2. 再返回 content（正式回答）
 * 3. 必须设置 stream: true（仅支持流式输出）
 */
const processStreamResponse = async function* (
  body: ReadableStream<Uint8Array>,
  onChunk?: StreamChunkHandler
): AsyncIterable<string> {
  const reader = body.getReader();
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

          if (delta?.reasoning_content) {
            const thinkingChunk = `【思考】${delta.reasoning_content}`;
            onChunk?.(thinkingChunk);
            yield thinkingChunk;
          }

          if (delta?.content) {
            onChunk?.(delta.content);
            yield delta.content;
          }
        } catch {
          // 忽略解析失败的行，继续读取后续数据
        }
      }
    }
  } finally {
    reader.releaseLock();
  }
};

/**
 * 流式响应阶段判断（Qwen3-Max-Thinking）
 * 
 * 阶段1：reasoning_content 不为空，content 为空 -> 思考中
 * 阶段2：reasoning_content 为空，content 不为空 -> 回答中
 * 
 * 说明：
 * - 思考模式必须设置 stream: true
 * - 思考链最长 81,920 tokens
 * - 非思考模式输入限制 258,048 tokens
 */
```

**特殊功能支持：**

1. **深度思考模式（Qwen3-Max-Thinking）：**
```typescript
// 开启思考过程输出
const requestBody = {
  model: 'qwen3-max-2026-01-23',
  messages,
  stream: true,          // Qwen3-Max-Thinking 必须开启流式输出
  enable_thinking: true, // 开启思考模式，模型将输出思考过程+正式回答
};
// 响应中 reasoning_content 字段包含思考过程
// 注意：该模型原生支持 Web 搜索、网页信息提取、代码解释器
```

2. **非思考模式（快速响应）：**
```typescript
// 关闭思考模式，适合简单任务
const requestBody = {
  model: 'qwen3-max-2026-01-23',
  messages,
  stream: true,
  enable_thinking: false, // 关闭思考模式
};
// 非思考模式延迟更低，适合简单对话和快速响应场景
```

3. **联网搜索：**
```typescript
const requestBody = {
  model: 'qwen3-max-2026-01-23',
  messages,
  enable_search: true, // 开启联网搜索（qwen3-max-2026-01-23原生支持）
};
```

**与 DeepSeek 的差异点：**

| 特性 | DeepSeek | Qwen (阿里云百炼) |
|-----|---------|------------------|
| 协议 | 原生 API | OpenAI 兼容 + DashScope |
| 思考模式 | reasoning_content | enable_thinking + reasoning_content |
| 流式格式 | SSE | SSE |
| Token用量 | 每chunk包含 | 仅在最后chunk包含（需设置include_usage） |
| 模型切换 | 模型名切换 | 不同模型ID |
| 地域选择 | 单地域 | 多地域（北京/新加坡/美国） |
| 快照版本 | 无 | 支持（如 qwen3-max-2026-01-23） |
| 思考工具 | 仅CoT | Web搜索+网页提取+代码解释器 |

**qwen3-max-2026-01-23 特殊说明：**

| 项目 | 说明 |
|-----|------|
| **版本类型** | 快照版（固定版本，不会自动更新） |
| **发布日期** | 2026-01-23 |
| **思考模式** | 支持，最长思维链 81,920 tokens |
| **非思考模式** | 支持，输入限制 258,048 tokens |
| **上下文长度** | 262,144 tokens |
| **最大输出** | 65,536 tokens |
| **内置工具** | Web搜索、网页信息提取、代码解释器 |
| **必须流式** | 是，仅支持 stream: true |
| **计费** | 思考模式：输入 2.5元/百万token，输出 10元/百万token |

**官方文档参考：**
- API文档：https://help.aliyun.com/zh/model-studio/qwen-api-reference/
- 流式输出：https://help.aliyun.com/zh/model-studio/stream
- 模型列表：https://help.aliyun.com/zh/model-studio/getting-started/models
- Qwen3-Max-Thinking介绍：https://qwen.ai/blog?id=qwen3-max-thinking

#### 扩展新模型指南

新增模型实现步骤：

1. **创建实现文件**：`services/llm/{model-name}.ts`
2. **定义 API 配置**：包括 BASE_URL、ENDPOINT、API_KEY 环境变量
3. **实现 generateStream 函数**：遵循统一函数签名
4. **处理 SSE 流式响应**：根据模型返回格式解析
5. **在 index.ts 添加路由**：

```typescript
// services/llm/index.ts
import { generateStream as newModelGenerateStream } from './new-model';

export const generateStream = async (...) => {
  switch (provider) {
    case 'new-model':
      return newModelGenerateStream(messages, parameters, onChunk);
    // ... 其他模型
  }
};
```

---

### 4.3 审查流程状态机

**实现方案：**
- 使用 Zustand 管理全局审查状态
- 定义严格的审查流程状态机

```
状态流转：
idle → parsing → initial → final → completed
         ↓          ↓         ↓
       error    error     error
```

**状态定义：**
- `idle`: 初始状态，等待用户上传
- `parsing`: 文档解析中
- `initial`: 初审进行中
- `final`: 复审进行中
- `completed`: 审查完成
- `error`: 错误状态

**选型理由：**
- 状态机模式避免非法状态转换
- Zustand 轻量，无需 Provider 包裹
- 支持持久化，页面刷新可恢复状态

---

### 4.4 提示词模板系统

**实现方案：**
- 提示词存储为独立的 `.md` 文件
- 使用 Vite 的 `?raw` 导入方式加载
- 实现变量替换机制

```typescript
// 提示词加载
import contractInitial from './contract-initial.md?raw';

/**
 * 构建消息数组
 * @param template 提示词模板（作为 system message）
 * @param userContent 用户内容（作为 user message）
 * @param userRole 用户角色（可选，附加到 system message）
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

**模板变量：**
- `{{userRole}}`: 用户角色（甲方/乙方/丙方）
- `{{reviewType}}`: 审查类型（合同/政策）
- `{{documentContent}}`: 文档内容
- `{{initialResult}}`: 初审结果（用于复审）

**选型理由：**
- Markdown 格式便于编写和维护
- 独立文件便于版本管理和热更新
- 变量替换简单高效

**关键约束：**
- 提示词文件需要通过构建工具处理
- 变量名需要严格约定避免冲突

---

### 4.5 本地数据持久化

**实现方案：**
- 统一使用 LocalStorage 进行数据持久化
- 大内容采用压缩存储，或仅保留元数据
- 实现数据版本控制和迁移机制

```typescript
// LocalStorage 封装
interface StorageAdapter<T> {
  get(key: string): T | null;
  set(key: string, value: T): void;
  remove(key: string): void;
  clear(): void;
}

class LocalStorageAdapter<T> implements StorageAdapter<T> {
  get(key: string): T | null {
    const item = localStorage.getItem(key);
    return item ? JSON.parse(item) : null;
  }

  set(key: string, value: T): void {
    localStorage.setItem(key, JSON.stringify(value));
  }

  remove(key: string): void {
    localStorage.removeItem(key);
  }

  clear(): void {
    localStorage.clear();
  }
}

// 使用示例
const configStorage = new LocalStorageAdapter<AppConfig>('app_config');
const historyStorage = new LocalStorageAdapter<ReviewRecord[]>('review_history');
```

**存储策略：**
- **应用配置**（< 10KB）：LocalStorage 直接存储
- **审查历史元数据**（< 100KB）：LocalStorage 存储记录列表（不含详细内容）
- **审查详细结果**（> 100KB）：可选择性存储，或仅保留最近 10 条完整记录
- **文档解析内容**：不持久化，仅保留在当前会话中

**选型理由：**
- LocalStorage 简单易用，同步 API，无需处理异步复杂度
- 本项目数据量小（单用户工具），LocalStorage 的 5-10MB 限制足够
- 去除 IndexedDB 减少架构复杂度，提升可维护性

**关键约束：**
- LocalStorage 有 5-10MB 限制，需监控存储使用情况
- 仅支持字符串存储，需要 JSON 序列化/反序列化
- 同源策略限制，不同域名无法共享数据
- 需考虑数据版本迁移（应用升级时）

**环境变量配置 (.env.local)：**

```bash
# .env.local - 本地环境变量（不提交到版本控制）

# LLM API 配置
VITE_DEEPSEEK_API_KEY=your_deepseek_api_key_here
VITE_QWEN_API_KEY=your_qwen_api_key_here

# API 基础 URL（可选，默认使用官方 API）
VITE_DEEPSEEK_BASE_URL=https://api.deepseek.com
VITE_QWEN_BASE_URL=https://dashscope.aliyuncs.com/compatible-mode/v1

# 应用配置
VITE_APP_NAME=法律审查智能助手
VITE_APP_VERSION=1.0.0

# 功能开关（开发调试用）
VITE_DEBUG_MODE=false
VITE_MOCK_LLM_RESPONSE=false
```

**环境变量使用说明：**
- `.env.local`：本地开发环境变量，**不提交到 Git**，在 `.gitignore` 中排除
- `.env.development`：开发环境共享配置
- `.env.production`：生产环境共享配置
- 所有变量必须以 `VITE_` 开头才能在客户端代码中访问

**在代码中使用：**
```typescript
// src/services/llm/deepseek.ts
const API_KEY = import.meta.env.VITE_DEEPSEEK_API_KEY;
const BASE_URL = import.meta.env.VITE_DEEPSEEK_BASE_URL || 'https://api.deepseek.com';

if (!API_KEY) {
  console.error('请设置 VITE_DEEPSEEK_API_KEY 环境变量');
}
```

---

### 4.6 流式响应处理

**实现方案：**
- 使用 ReadableStream API 处理 SSE (Server-Sent Events)
- 实现自定义 Hook 管理流式状态

```typescript
function useStreamingReview() {
  const [content, setContent] = useState('');
  const [isStreaming, setIsStreaming] = useState(false);

  const startStream = async (messages: Message[], config: ModelConfig) => {
    setIsStreaming(true);
    setContent('');

    try {
      const stream = await llmService.stream(messages, config);
      for await (const chunk of stream) {
        setContent(prev => prev + chunk.content);
      }
    } finally {
      setIsStreaming(false);
    }
  };

  return { content, isStreaming, startStream };
}
```

**选型理由：**
- 流式输出提升用户体验，实时看到审查进度
- SSE 是 LLM API 的标准流式协议
- React 状态管理配合异步迭代器简洁高效

**关键约束：**
- 需要处理连接中断和重连
- 流式内容需要累积存储
- 取消操作需要中断流读取

---

## 6. 部署方案

### 5.1 构建配置

**Vite 生产构建：**
```bash
# 开发
npm run dev

# 生产构建
npm run build

# 预览生产构建
npm run preview
```

**构建输出：**
- 静态 HTML/CSS/JS 文件
- 支持部署到任何静态托管服务

### 5.2 部署选项

| 方案 | 适用场景 | 复杂度 |
|------|---------|--------|
| **Vercel** | 快速上线，自动部署 | 低 |
| **Netlify** | 类似 Vercel，免费额度高 | 低 |
| **GitHub Pages** | 完全免费，适合开源项目 | 低 |
| **阿里云 OSS** | 国内访问快，需要备案 | 中 |
| **Nginx 自建** | 企业内网部署 | 中 |

**推荐方案：**
- **开发/测试**：Vercel 自动部署
- **生产环境**：根据用户地理位置选择 Vercel（海外）或 阿里云 OSS（国内）

---

## 7. 质量检查清单

- [x] 技术栈与项目规模匹配（单用户工具，纯前端方案）
- [x] 遵守 PRD 中的约束条件（无需后端，LocalStorage 持久化）
- [x] 数据模型包含 id + 时间戳字段
- [x] 关键技术点 6 个（覆盖核心需求）
- [x] 没有具体代码实现（只描述架构方案）
- [x] 目录结构清晰有注释
- [x] 部署方案明确可行
- [x] 包管理工具明确（pnpm）
- [x] 时间处理方案明确（date-fns）
- [x] 环境变量配置说明完整（.env.local）

---

**文档版本：** 2.0
**最后更新：** 2026-02-03
**基于 PRD 版本：** 2.0
**基于设计文档版本：** 2.0
**分层架构版本：** 2.0

## 附录：.gitignore 配置建议

```gitignore
# Dependencies
node_modules/
.pnpm-store/

# Build output
dist/
build/

# Environment variables（重要：保护 API Key）
.env.local
.env.*.local

# IDE
.idea/
.vscode/
*.swp
*.swo

# OS
.DS_Store
Thumbs.db

# Logs
*.log
npm-debug.log*
pnpm-debug.log*
```
