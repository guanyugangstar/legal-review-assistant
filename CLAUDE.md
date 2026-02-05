# CLAUDE.md - Development Guidelines

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## 系统环境 (System Environment)

- **操作系统**: Windows 11
- **首选终端**: PowerShell 7+ / Git Bash

## Git 用户信息

```
user.email: guanyugangstar@outlook.com
user.name: guanyugangstar
```

---

## Project Overview

**法律审查智能助手** (Legal Review AI Assistant) is an AI-powered legal document review system that helps users quickly identify legal risks in contracts and policy documents.

### Core Value Propositions

- **Professional & Reliable**: Review logic designed by senior lawyers
- **Efficient & Convenient**: Automated review process
- **Comprehensive Coverage**: Supports contracts and policy documents

### Technology Stack

| Layer                  | Technology                             |
| ---------------------- | -------------------------------------- |
| **Frontend Framework** | React 18 + TypeScript                  |
| **Build Tool**         | Vite 5                                 |
| **Styling**            | Tailwind CSS 3.4                       |
| **UI Components**      | Headless UI + Radix UI                 |
| **State Management**   | React Query (TanStack Query) + Zustand |
| **Document Parsing**   | mammoth.js + pdf.js                    |
| **Markdown Rendering** | react-markdown + remark-gfm            |
| **LLM Services**       | DeepSeek API / Qwen 3-Max API          |
| **Package Manager**    | pnpm                                   |

---

## 基础交互规则 (Basic Interaction Rules)

1. 如果回答的是代码，请说明每个关键节点，比较难懂的代码增加中文注释
2. 如生成的代码行数超过 200 行时，请考虑拆分代码以及考虑其颗粒度是否适合

---

## Build, Test & Development Commands

### Development

```bash
pnpm install                   # Install dependencies
pnpm dev                       # Start Vite dev server
pnpm build                     # Production build
pnpm preview                   # Preview production build
```

### Testing

```bash
pnpm test                      # Run all tests
pnpm test:watch                # Run tests in watch mode
pnpm test -- Button.test.tsx   # Run single test file
pnpm test -- -t "should render" # Run tests matching pattern
```

### Code Quality

```bash
pnpm lint                      # Run ESLint
pnpm lint:fix                  # Auto-fix ESLint issues
pnpm format                    # Run Prettier
pnpm typecheck                 # TypeScript type check
pnpm check                     # Run lint + typecheck + test
```

---

## Project Architecture

### 分层架构原则 (Layered Architecture)

| 层级 (Layer)   | 职责 (Responsibility)          | 技术 (Technology) |
| -------------- | ------------------------------ | ----------------- |
| **组件层**     | UI 渲染，用户交互              | React Components  |
| **业务逻辑层** | 组合数据操作，实现完整业务流程 | Custom Hooks      |
| **状态管理层** | UI 状态、流程状态机、临时数据  | Zustand           |
| **数据获取层** | 异步操作状态管理、缓存、重试   | React Query       |
| **基础服务层** | 纯技术能力，调用外部 API       | Services          |

### Key Principles

1. **Zustand manages**: UI state, flow state machine, temporary data (e.g., streaming content)
2. **React Query manages**: Async operation loading/error states, retry strategies, caching
3. **Services do**: Pure technical capabilities, directly call external APIs, no React dependencies

### Directory Structure

```
src/
├── components/               # UI Components Layer
│   ├── common/               # General base components (Button, Card, Select, Progress, etc.)
│   ├── layout/               # Layout components (Sidebar, Header, MainLayout)
│   ├── upload/               # Upload-related components (FileUploader, UploadConfig)
│   ├── review/               # Review result components (ReviewProgress, ReviewResult, MarkdownRenderer)
│   └── settings/             # Settings components (ParameterSlider)
├── pages/                    # Page components (Home, Review, Result)
├── query/                    # React Query Configuration Layer
│   ├── client.ts             # QueryClient instance
│   ├── keys.ts               # QueryKey constants
│   └── index.ts              # Unified exports
├── stores/                   # Zustand State Management Layer
│   ├── reviewStore.ts        # Review flow state
│   ├── historyStore.ts       # History record state
│   ├── configStore.ts        # App config state
│   └── index.ts              # Unified exports
├── hooks/                    # Business Logic Hooks Layer
│   ├── useReviewFlow.ts      # Core: Orchestrates review flow
│   ├── useParseDocument.ts   # Document parsing
│   ├── useInitialReview.ts   # Initial review
│   ├── useFinalReview.ts     # Final review
│   ├── useAddHistory.ts      # Add to history
│   └── index.ts              # Unified exports
├── services/                 # Pure Technical Services Layer
│   ├── llm/                  # LLM services
│   │   ├── index.ts          # generateStream unified interface
│   │   ├── deepseek.ts       # DeepSeek API implementation
│   │   └── qwen.ts           # Qwen API implementation
│   └── parser/               # Document parsing services
│       ├── index.ts          # parseDocument unified interface
│       ├── word.ts           # Word document parsing
│       ├── pdf.ts            # PDF parsing
│       └── text.ts           # Text parsing
├── templates/prompts/        # LLM prompt templates
│   ├── contract-initial.md   # Contract initial review
│   ├── contract-final.md     # Contract final review
│   ├── policy-initial.md     # Policy initial review
│   ├── policy-final.md       # Policy final review
│   └── index.ts              # Prompt exports
├── types/                    # TypeScript definitions
│   ├── review.ts             # Review types
│   ├── llm.ts                # LLM types
│   ├── document.ts           # Document types
│   └── config.ts             # Config types
├── utils/                    # Utility functions
│   ├── helpers.ts            # General helpers
│   ├── promptBuilder.ts      # Prompt builder
│   ├── fileValidator.ts      # File validation
│   └── markdownFormatter.ts  # Markdown formatter
└── constants/                # Constants
    ├── models.ts             # Model constants
    ├── review.ts             # Review constants
    └── config.ts             # Config defaults
```

### Key Architectural Patterns

#### 1. Review Flow State Machine

The review process follows a strict state machine managed by `reviewStore.ts`:

```typescript
type ReviewStatus =
  | 'idle' // Initial state, waiting for user action
  | 'parsing' // Document parsing in progress
  | 'initial' // Initial review in progress
  | 'final' // Final review in progress
  | 'completed' // All reviews completed
  | 'error'; // Error occurred
```

**Important**: The review flow is sequential: idle → parsing → initial → final → completed. Each stage must complete before the next begins.

**中文说明**: 审查流程遵循严格的状态机，状态依次为：空闲 → 解析中 → 初审中 → 复审中 → 完成。每个阶段必须完成后才能进入下一阶段。

#### 2. Dual-Model Review Strategy

The system uses different LLM models for initial and final reviews:

- **Initial Review**: DeepSeek (default) - Strong reasoning for complex legal logic
- **Final Review**: Qwen 3-Max (default) - Balanced comprehensive review capabilities

**Rationale**: Different models catch different types of issues, similar to having two different lawyers review the same document.

#### 3. Prompt Template System

Prompts are stored as Markdown files in `src/templates/prompts/` with the following structure:

- `contract-initial.md` - Contract initial review prompts
- `contract-final.md` - Contract final review prompts
- `policy-initial.md` - Policy document initial review prompts
- `policy-final.md` - Policy document final review prompts

Each prompt uses `{{variableName}}` syntax for dynamic variable injection.

#### 4. Document Parsing Architecture

Documents are parsed client-side using:

- **Word (.docx)**: mammoth.js - Converts to HTML then extracts text
- **PDF**: pdf.js - Renders to canvas then extracts text
- **Text/Markdown**: Native FileReader API

All parsing happens in the browser - documents never leave the user's machine.

---

## Environment Configuration

### Required Environment Variables

Create `.env.local` file (already in `.gitignore`):

```bash
# LLM API Configuration (Required)
VITE_DEEPSEEK_API_KEY=your_deepseek_api_key_here
VITE_QWEN_API_KEY=your_qwen_api_key_here

# API Base URLs (Optional, defaults to official APIs)
VITE_DEEPSEEK_BASE_URL=https://api.deepseek.com
VITE_QWEN_BASE_URL=https://dashscope.aliyuncs.com/compatible-mode/v1

# App Configuration
VITE_APP_NAME=法律审查智能助手
VITE_APP_VERSION=1.0.0

# Feature Flags (Development)
VITE_DEBUG_MODE=false
VITE_MOCK_LLM_RESPONSE=false
```

> 注意：本项目为纯前端应用，API Key 对最终使用者可见；环境变量注入仅避免 Key 写入仓库，不等同于“安全存储密钥”。默认仅在内存中使用 Key，如提供“记住 Key”，需明确风险告知并支持一键清除。

### Getting API Keys

**DeepSeek:**

1. Visit https://platform.deepseek.com/
2. Register/login
3. Go to "API Keys" page to create a new key

**Qwen (Alibaba Cloud):**

1. Visit https://dashscope.aliyun.com/
2. Login with Alibaba Cloud account
3. Go to "API Key Management" to create a new key

---

## Supported Models & Configuration

### Available Models

| Model                  | Provider | Context Length | Use Case             |
| ---------------------- | -------- | -------------- | -------------------- |
| `deepseek-chat`        | DeepSeek | 64K            | General conversation |
| `deepseek-reasoner`    | DeepSeek | 64K            | Complex reasoning    |
| `qwen3-max-2026-01-23` | Alibaba  | 262K           | Qwen3 Max snapshot   |

### Default Configuration

```typescript
// Initial review defaults
const DEFAULT_INITIAL_CONFIG = {
  provider: 'deepseek',
  modelId: 'deepseek-chat',
  temperature: 0.3, // Lower = more deterministic
  topP: 0.8,
  maxTokens: 8192,
  enableThinking: false,
};

// Final review defaults
const DEFAULT_FINAL_CONFIG = {
  provider: 'qwen',
  modelId: 'qwen3-max-2026-01-23',
  temperature: 0.2, // Even lower for strict review
  topP: 0.7,
  maxTokens: 16384,
  enableThinking: false,
};

// Parameter presets
const PARAMETER_PRESETS = {
  strict: { temperature: 0.1, topP: 0.5 },
  standard: { temperature: 0.3, topP: 0.8 },
  relaxed: { temperature: 0.7, topP: 0.9 },
};
```

---

## Code Style Guidelines

### TypeScript & Types

- Use strict TypeScript configuration
- Define interfaces for all component props and API responses
- Prefer `interface` over `type` for object shapes
- Use explicit return types for public functions
- Avoid `any`; use `unknown` when type is uncertain

### Naming Conventions

| Type             | Convention             | Example                |
| ---------------- | ---------------------- | ---------------------- |
| Components       | PascalCase             | `DocumentUploader.tsx` |
| Hooks            | camelCase + use prefix | `useDocumentParser.ts` |
| Services         | camelCase              | `llmService.ts`        |
| Types/Interfaces | PascalCase             | `ReviewResult`         |
| Utilities        | camelCase              | `formatFileSize.ts`    |
| Constants        | SCREAMING_SNAKE_CASE   | `MAX_FILE_SIZE`        |

### Import Ordering

1. React/Third-party libraries
2. Absolute imports (`@/components`, `@/utils`)
3. Relative imports (`./`, `../`)
4. Types/Interfaces

Use `@` alias pointing to `src/` directory.

### Error Handling

```typescript
try {
  const result = await riskyOperation();
  return result;
} catch (error) {
  console.error('操作失败:', error);
  throw new Error('用户友好的错误信息');
}
```

### Component Patterns

- Use function components and Hooks
- Keep components under 150 lines, split into smaller ones
- Extract complex logic into custom Hooks
- Use destructuring in function parameters
- Use React Query for server state management

### State Management

| Type         | Solution                     |
| ------------ | ---------------------------- |
| Local State  | `useState`, `useReducer`     |
| Server State | React Query (TanStack Query) |
| Global State | Zustand store                |

---

## 代码质量与重构规范 (Code Quality & Refactoring)

### 通用编码规范

1. **避免不必要的对象复制或克隆** - Avoid unnecessary object copying or cloning
2. **避免多层嵌套，提前返回** - Avoid multi-level nesting, use early returns
3. **使用适当的并发控制机制** - Use appropriate concurrency control mechanisms

### 重构过程原则

1. **小步重构 (Small Steps Refactoring)**
   - 每次只做一个小改动，然后测试
   - 频繁提交，保持代码随时可工作
   - Make one small change at a time, then test
   - Commit frequently, keep code working at all times

### 代码审查 (Code Review)

- 重构后进行代码审查，确保质量
- Conduct code reviews after refactoring to ensure quality

### 代码可读性优化 (Code Readability)

#### 1. 命名约定 (Naming Conventions)

- 使用有意义、描述性的名称
- 遵循项目或语言的命名规范
- 避免缩写和单字母变量（除非是约定俗成的，如循环中的i）
- Use meaningful, descriptive names
- Follow project or language naming conventions
- Avoid abbreviations and single-letter variables (except common ones like `i` in loops)

#### 2. 代码组织 (Code Organization)

- 相关代码应该放在一起
- 保持适当的代码层次
- 保持适当的抽象层次
- Related code should be grouped together
- Maintain appropriate code hierarchy
- Keep appropriate abstraction levels

#### 3. 注释与文档 (Comments & Documentation)

- 注释应该解释为什么，而不是做什么
- 为公共API提供清晰的文档
- 更新注释以反映代码变化
- 业务逻辑使用中文注释
- Comments should explain WHY, not WHAT
- Provide clear documentation for public APIs
- Update comments to reflect code changes
- Use Chinese comments for business logic

### Comments

- Use JSDoc for public functions and complex logic
- Explain **WHY** not **WHAT** (code should be self-explanatory)
- Use Chinese comments for business logic (per CLAUDE.md requirement)
- Keep comments concise and up-to-date

---

## Important Constraints & Limitations

### Technical Constraints

1. **Pure Frontend Solution**: No backend service required, all logic runs in browser
2. **LocalStorage Persistence**: Single-user tool scenario, LocalStorage sufficient for data persistence
3. **Document Size Limit**: Maximum 15MB file support
4. **File Formats**: Supports .txt, .docx, .md, .pdf formats

### API Constraints

1. **Streaming Output**: Qwen3-Max-Thinking only supports `stream: true`
2. **Context Limits**:
   - DeepSeek: 64K
   - Qwen3-Max: 262K (thinking mode input limit 32K)
3. **Thinking Chain Length**: Qwen3-Max thinking chain max 81,920 tokens

### 常见坑 (Gotchas)

#### Qwen 复审思考链不显示

- **现象**：`test/` 脚本可拿到 `delta.reasoning_content`，但页面 UI 复审只输出最终结果、没有思考链。
- **根因**：复审配置由 Zustand persist 到 localStorage（`app-config`）。旧缓存里缺少 `enableThinking` 字段时，UI 侧会以 `undefined/false` 发起请求，导致 Qwen 不返回 `reasoning_content`。
- **要点**：
  - 启用思考：请求体需携带 `enable_thinking: true`，并使用支持思考的模型（如 `qwen3-max-2026-01-23`）。
  - 兼容旧缓存：持久化状态需要与最新默认值 merge（避免新字段丢失），并提供“重置配置”以清理旧 localStorage。

### Data Security

1. **Key Boundary**: In a pure frontend app, API keys are visible to end users; env injection avoids committing keys, not secrecy
2. **Storage Policy**: Use keys in-memory by default; if “remember key” exists, disclose risks and allow clearing
3. **User Privacy**: Documents parsed locally; only necessary text is sent to LLM APIs

---

## Key Documentation References

| Document             | Path                                              | Description                             |
| -------------------- | ------------------------------------------------- | --------------------------------------- |
| **PRD**              | `/d/code/censor-assistant/prd.md`                 | Product Requirements Document (Chinese) |
| **Tech Design**      | `/d/code/censor-assistant/TECH-DESIGN.md`         | Technical Architecture Document         |
| **Agents Guide**     | `/d/code/censor-assistant/agents.md`              | Development Guidelines for AI Agents    |
| **Prompt Templates** | `/d/code/censor-assistant/src/templates/prompts/` | LLM prompt templates                    |

---

## Disclaimer

The review opinions provided by this system are for reference only and do not constitute formal legal opinions. Users should consult professional lawyers for final legal advice. The system is not responsible for any losses resulting from the use of review opinions.

---

## 文档版本 (Document Version)

- **文档版本**: 2.3
- **最后更新**: 2026-02-05
- **基于 PRD**: 2.0
- **基于技术设计**: 2.0
- **分层架构版本**: 2.0
