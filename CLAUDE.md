# CLAUDE.md - Development Guidelines

This file provides guidance to Claude Code when working with code in this repository.

## 系统环境

- **操作系统**: Windows 11
- **首选终端**: Git Bash
- **Git 用户**: guanyugangstar@outlook.com

---

## Project Overview

**法律审查智能助手** - AI-powered legal document review system for contracts and policy documents.

### Core Features

- 📄 文档上传与解析（Word/PDF/TXT/MD）- 纯客户端解析
- 🔍 智能合同审查（初审 + 复审）
- 📋 政策文件审查（初审 + 复审）
- 🤖 智能搜索（自动搜索补充资料）
- ⚙️ 多模型支持（DeepSeek / Qwen 3-Max）
- 📊 结构化风险展示 + 思考链查看
- 📚 本地历史记录管理

### Technology Stack

| Layer            | Technology                  |
| ---------------- | --------------------------- |
| Frontend         | React 18 + TypeScript 5     |
| Build Tool       | Vite 5                      |
| Styling          | Tailwind CSS 3.4            |
| State Management | Zustand + React Query       |
| Document Parsing | mammoth.js + pdf.js         |
| Auto Search      | Custom Agent (LLM-based)    |
| Markdown         | react-markdown + remark-gfm |
| Package Manager  | pnpm                        |

---

## Commands

```bash
# Development
pnpm install          # Install dependencies
pnpm dev              # Start dev server (http://localhost:5173)
pnpm build            # Production build
pnpm preview          # Preview production build

# Code Quality
pnpm lint             # Run ESLint
pnpm lint:fix         # Auto-fix ESLint issues
pnpm format           # Run Prettier
pnpm typecheck        # TypeScript type check
```

**Note**: No test runner configured yet.

---

## Project Structure

```
src/
├── components/
│   ├── common/         # Button, Card, Select, Progress
│   ├── layout/         # Sidebar, Header, MainLayout
│   ├── upload/         # FileUploader, UploadConfig
│   ├── review/         # ReviewProgress, ReviewResult, StructuredReview
│   └── settings/       # ModelSelector, ParameterSlider
├── pages/              # Home, Review, Result
├── hooks/              # useReviewFlow, useParseDocument, etc.
├── stores/             # Zustand (reviewStore, historyStore, configStore)
├── services/
│   ├── llm/           # DeepSeek, Qwen API implementations
│   └── parser/        # Word, PDF, Text parsers
├── templates/          # Prompt templates (.md files)
├── types/              # TypeScript definitions
├── utils/              # Utility functions
└── constants/          # Constants
```

---

## Architecture

### Layer Responsibilities

| Layer      | Responsibility                 | Technology   |
| ---------- | ------------------------------ | ------------ |
| Components | UI rendering, user interaction | React        |
| Hooks      | Business logic composition     | Custom Hooks |
| Stores     | UI state, flow state machine   | Zustand      |
| Query      | Async operations, caching      | React Query  |
| Services   | Pure technical capabilities    | Services     |
| Agent      | Auto search orchestration      | AutoSearch   |

### Review Flow State Machine

```
idle → parsing → [searching] → initial → final → completed
       ↓           ↓            ↓         ↓
     error       error        error     error
```

- `idle`: 初始状态
- `parsing`: 文档解析中
- `searching`: 智能搜索补充资料（可选，仅在开启自动搜索时出现）
- `initial`: 初审中
- `final`: 复审中
- `completed`: 完成
- `error`: 错误状态

### Auto Search State Machine

```
idle → analyzing → searching → synthesizing → completed
              ↓        ↓            ↓
            error    error        error
```

- `analyzing`: 分析文档知识空白
- `searching`: 检索相关法规
- `synthesizing`: 生成补充报告
- `completed`: 搜索完成
- `failed`: 搜索失败（不中断主流程）

---

## Environment Configuration

Create `.env.local`:

```bash
# 必需：至少配置一个 API Key
VITE_DEEPSEEK_API_KEY=your_key
VITE_QWEN_API_KEY=your_key

# 可选：自定义 API 地址
VITE_DEEPSEEK_BASE_URL=https://api.deepseek.com
VITE_QWEN_BASE_URL=https://dashscope.aliyuncs.com/compatible-mode/v1
```

⚠️ **Security**: 纯前端应用，API Key 对用户可见。定位为"用户自备 Key 的本地工具"。

---

## Code Style

### TypeScript

- Use strict mode
- Prefer `interface` over `type`
- Avoid `any`, use `unknown`
- Explicit return types on functions

### Naming Conventions

| Type       | Convention      | Example            |
| ---------- | --------------- | ------------------ |
| Components | PascalCase      | `ReviewResult.tsx` |
| Hooks      | use + camelCase | `useReviewFlow.ts` |
| Services   | camelCase       | `llmService.ts`    |
| Types      | PascalCase      | `ReviewRecord`     |
| Constants  | SCREAMING_SNAKE | `MAX_FILE_SIZE`    |

### Import Order

```typescript
// 1. React/Third-party
import React from 'react';

// 2. Absolute imports
import { Button } from '@/components/common';

// 3. Relative imports
import { ReviewPanel } from './ReviewPanel';

// 4. Types
import type { ReviewRecord } from '@/types';
```

### Formatting (Prettier)

- Semi: true
- Single quotes: true
- Tab width: 2
- Print width: 100
- Trailing commas: all

---

## Code Quality Guidelines

### 基础交互规则

1. 代码回答需说明关键节点，难懂代码增加中文注释
2. 代码超过 200 行时考虑拆分

### 通用编码规范

1. **避免不必要的对象复制或克隆**
2. **避免多层嵌套，提前返回**
3. **使用适当的并发控制机制**

### 重构原则

1. **小步重构**
   - 每次只做一个小改动，然后测试
   - 频繁提交，保持代码随时可工作

### 代码可读性

1. **命名约定** - 使用有意义、描述性的名称，避免缩写
2. **代码组织** - 相关代码放在一起，保持适当层次
3. **注释与文档** - 解释"为什么"而非"做什么"，业务逻辑使用中文注释

### Component Guidelines

- Function components + Hooks only
- Keep under 150 lines
- Props destructuring in parameters
- Debounce user input (≥300ms)
- Use `React.memo` for expensive renders

### Error Handling

```typescript
try {
  const result = await operation();
  return result;
} catch (error) {
  console.error('操作失败:', error);
  // 用户友好的错误信息
  throw new Error('处理失败，请重试');
}
```

---

## Important Notes

### Constraints

1. **纯前端方案** - 所有逻辑在浏览器运行
2. **LocalStorage 限制** - 约 5-10MB，仅保存元数据
3. **文件限制** - 最大 15MB，支持 .txt, .docx, .md, .pdf

### API 限制

1. **上下文长度**:
   - DeepSeek: 64K
   - Qwen 3-Max: 262K (thinking 模式输入限制 32K)
2. **思考链长度**: Qwen 3-Max 最大 81,920 tokens

### Known Issues

**Qwen 复审思考链不显示**

- **原因**: 旧缓存缺少 `enableThinking` 字段
- **解决**: 请求体需携带 `enable_thinking: true`，使用支持思考的模型

---

## Related Documentation

| Document    | Path                   | Description     |
| ----------- | ---------------------- | --------------- |
| README      | `/README.md`           | 项目说明        |
| AGENTS      | `/AGENTS.md`           | AI 开发代理指南 |
| PRD         | `/docs/PRD.md`         | 产品需求文档    |
| Tech Design | `/docs/TECH-DESIGN.md` | 技术架构文档    |

---

## Disclaimer

The review opinions provided by this system are for reference only and do not constitute formal legal opinions. Users should consult professional lawyers for final legal advice.

---

**文档版本**: 2.4  
**最后更新**: 2026-02-06  
**基于**: PRD 2.0 / Tech Design 2.0
