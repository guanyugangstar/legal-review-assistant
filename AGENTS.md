# 法律审查智能助手 - AI开发规范

**项目版本**: 2.2
**最后更新**: 2026-02-05
**基于文档**: PRD v2.0, TECH-DESIGN v2.0

---

## 1. 项目概述

### 1.1 产品定位
法律审查智能助手是一款基于 AI 的法律文档审查系统，通过 LLM 技术辅助用户快速识别合同和政策文件中的法律风险，提供专业、高效的法律审查服务。

### 1.2 技术架构
- **前端框架**: React 18 + TypeScript + Vite
- **状态管理**: React Query (服务端) + Zustand (客户端)
- **样式方案**: Tailwind CSS 3.4
- **包管理**: pnpm
- **部署方式**: 纯前端静态部署

### 1.3 核心功能
- 文档上传与解析（Word/PDF/TXT/MD）
- 合同审查（初审 + 复审）
- 政策文件审查（初审 + 复审）
- LLM 模型选择与参数配置（DeepSeek / Qwen 3-Max）
- 历史记录管理

---

## 2. 技术栈详情

### 2.1 核心技术选型

| 技术 | 版本 | 用途 |
|------|------|------|
| React | 18.x | UI 组件化框架 |
| TypeScript | 5.x | 静态类型检查 |
| Vite | 5.x | 构建工具 |
| Tailwind CSS | 3.4.x | 原子化样式 |
| React Query | 5.x | 服务端状态 |
| Zustand | 4.x | 客户端状态 |
| mammoth.js | - | Word 文档解析 |
| pdf.js | - | PDF 文档解析 |
| react-markdown | - | Markdown 渲染 |
| remark-gfm | - | GitHub Flavored Markdown 支持 |
| date-fns | - | 时间处理 |

### 2.2 环境变量配置

```bash
# .env.local - 本地环境变量（不提交到 Git）

# LLM API 配置
VITE_DEEPSEEK_API_KEY=your_deepseek_api_key_here
VITE_QWEN_API_KEY=your_qwen_api_key_here

# API 基础 URL（可选）
VITE_DEEPSEEK_BASE_URL=https://api.deepseek.com
VITE_QWEN_BASE_URL=https://dashscope.aliyuncs.com/compatible-mode/v1

# 应用配置
VITE_APP_NAME=法律审查智能助手
VITE_APP_VERSION=1.0.0

# 功能开关
VITE_DEBUG_MODE=false
VITE_MOCK_LLM_RESPONSE=false
```

---

## 3. 项目结构

```
src/
├── components/           # 可复用组件
│   ├── common/          # 通用基础组件（Button、Card、Select、Progress）
│   ├── layout/          # 布局组件（Sidebar、Header、MainLayout）
│   ├── upload/          # 上传相关组件（FileUploader、UploadConfig）
│   ├── review/          # 审查结果组件（ReviewProgress、ReviewResult、MarkdownRenderer）
│   └── settings/        # 设置组件（ModelSelector、ParameterSlider）
├── pages/               # 页面组件（Home、Review、Result）
├── query/               # React Query 配置
├── stores/              # Zustand 状态管理
├── hooks/               # 业务逻辑 Hooks
├── services/            # 纯技术能力服务层
│   ├── llm/            # LLM 相关服务
│   └── parser/          # 文档解析服务
├── templates/           # 提示词模板
├── types/               # TypeScript 类型定义
├── utils/               # 工具函数
└── constants/           # 常量定义
```

---

## 4. 开发规范

### 4.1 TypeScript 规范
- 使用 **严格 TypeScript** 配置
- 定义接口用于所有组件 props 和 API 响应
- 优先使用 `interface` 定义对象类型
- 避免使用 `any`，不确定时使用 `unknown`
- 函数使用显式返回类型

### 4.2 命名约定

| 类型 | 规范 | 示例 |
|------|------|------|
| 组件 | PascalCase | `DocumentUploader.tsx` |
| Hooks | use 前缀 + camelCase | `useDocumentParser.ts` |
| Services | camelCase | `llmService.ts` |
| 类型/接口 | PascalCase | `ReviewResult` |
| Utils | camelCase | `formatFileSize.ts` |
| 常量 | SCREAMING_SNAKE_CASE | `MAX_FILE_SIZE` |
| 变量 | 完整单词，避免缩写 | `fileName` (非 `fn`) |

### 4.3 Import 顺序

1. React/第三方库
2. 绝对导入（`@/components`、`@/utils`）
3. 相对导入（`./`、`../`）
4. 类型/接口

```typescript
import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { Button } from '@/components/common';
import { ReviewResult } from '@/types';
import { formatDate } from '@/utils';
import type { User } from '@/types';
```

### 4.4 错误处理

- API 调用使用 `try/catch`
- 创建自定义错误类型处理领域特定错误
- 使用 `console.error` 或 logger 记录错误上下文
- UI 显示用户友好的错误消息
- 不向用户暴露敏感错误详情
- 使用提前返回避免深层嵌套

### 4.5 组件模式

- 使用函数组件 + Hooks
- 组件控制在 150 行以内
- 使用自定义 Hooks 提取复杂逻辑
- 函数参数中使用 props 解构
- 使用 React Query 管理服务端状态

### 4.6 状态管理

| 状态类型 | 方案 | 存储位置 |
|----------|------|----------|
| 本地状态 | useState、useReducer | 组件内 |
| 服务端状态 | React Query | query/ 目录 |
| 全局状态 | Zustand | stores/ 目录 |

---

## 5. 分层架构原则

### 5.1 架构层级

| 层级 | 职责 | 技术实现 |
|------|------|----------|
| **组件层** | UI 渲染、用户交互 | React Components |
| **业务逻辑层** | 组合数据操作、实现业务流程 | 自定义 Hooks |
| **状态管理层** | UI 状态、流程状态机、临时数据 | Zustand |
| **数据获取层** | 异步操作状态管理、缓存、重试 | React Query |
| **基础服务层** | 纯技术能力、调用外部 API | Services |

### 5.2 Zustand 管理范围
- UI 状态（主题、侧边栏展开/折叠）
- 审查流程状态机
- 临时数据（流式输出内容）

### 5.3 React Query 管理范围
- 异步操作的 loading/error 状态
- 重试策略
- 缓存

### 5.4 Services 管理范围
- 纯技术能力
- 直接调用外部 API
- 无 React 依赖

---

## 6. 代码质量要求

### 6.1 通用编码规范

1. 避免不必要的对象复制或克隆
2. 避免多层嵌套，使用提前返回
3. 使用适当的并发控制机制

### 6.2 组件粒度

- 单文件单组件（除非紧密相关）
- 组件与测试文件同目录：`Component.tsx` + `Component.test.tsx`
- 代码超过 200 行应考虑拆分

### 6.3 性能优化

- 使用 `React.memo` 优化昂贵渲染
- 对复杂计算使用 `useMemo` / `useCallback`
- 使用 `React.lazy` 懒加载路由组件
- 用户输入处理使用防抖（≥300ms）

---

## 7. 测试要求

### 7.1 测试范围
- 工具函数
- 自定义 Hooks
- 关键业务组件

### 7.2 测试规范
- 使用 React Testing Library 模式
- Mock 外部 API 和服务
- 测试用户交互，非实现细节
- 保持代码覆盖率 > 70%

### 7.3 测试命令

```bash
# 运行所有测试
pnpm test

# 监听模式
pnpm test:watch

# 运行单个测试文件
pnpm test -- Button.test.tsx

# 运行匹配模式的测试
pnpm test -- -t "should render"
```

---

## 8. 代码检查与格式化

### 8.1 命令

```bash
# ESLint
pnpm lint              # 运行 ESLint
pnpm lint:fix          # 自动修复 ESLint 问题

# Prettier
pnpm format            # 运行 Prettier

# TypeScript
pnpm typecheck         # TypeScript 类型检查

# 完整检查
pnpm check            # lint + typecheck + test
```

### 8.2 Git 工作流

- 使用 Git Bash（Windows）
- 用户信息配置：
  - Email: guanyugangstar@outlook.com
  - Name: guanyugangstar
- 遵循 Conventional Commits 规范
- 小步重构，每次提交保持代码可工作

---

## 9. 关键功能实现指南

### 9.1 文档解析

- Word 文档使用 `mammoth.js` 转换为纯文本
- PDF 文档使用 `pdf.js` 提取文本内容
- 文本文件直接读取
- 客户端解析，不上传服务器（隐私保护）

### 9.2 LLM 服务封装

- 使用统一入口 `services/llm/index.ts`
- 支持 DeepSeek 和 Qwen 3-Max 双模型
- 实现 SSE 流式响应处理
- 扩展新模型需实现 `generateStream` 函数

### 9.3 提示词模板

- 存储为独立 `.md` 文件
- 使用 Vite 的 `?raw` 方式加载
- 变量格式：`{{variableName}}`

### 9.4 审查流程状态机

```
idle → parsing → initial → final → completed
       ↓          ↓         ↓
     error      error     error
```

---

## 10. 数据模型

### 10.1 核心类型定义

```typescript
// 审查记录
interface ReviewRecord {
  id: string;
  createdAt: number;
  updatedAt: number;
  fileName: string;
  fileType: 'docx' | 'pdf' | 'txt' | 'md';
  reviewType: 'contract' | 'policy';
  userRole?: 'party-a' | 'party-b' | 'party-c';
  initialConfig: ModelConfig;
  finalConfig: ModelConfig;
  parsedContent?: string;
  initialResult?: string;
  finalResult?: string;
  status: ReviewStatus;
  error?: ReviewError;
}

// 模型配置
interface ModelConfig {
  provider: 'deepseek' | 'qwen';
  modelId: string;
  temperature: number;
  topP: number;
  maxTokens: number;
  enableThinking?: boolean;
}
```

---

## 11. 注意事项

### 11.1 密钥与安全
- 纯前端应用，API Key 对最终用户可见
- 环境变量仅避免 Key 写入仓库
- 应定位为"用户自备 Key 的本地工具"
- 如需统一管理 Key，必须引入后端代理层

### 11.2 存储限制
- LocalStorage 限制 5-10MB
- 审查历史仅保留元数据
- 详细结果选择性存储或限制数量

### 11.3 V2+ 功能预留
- Agent 信息补充功能需预留扩展点
- 审查流程中预留 Agent 调用节点
- 抽象 LLM 服务层支持后续 Agent 能力接入

---

## 12. 常用命令速查

| 命令 | 说明 |
|------|------|
| `pnpm install` | 安装依赖 |
| `pnpm dev` | 启动开发服务器 |
| `pnpm build` | 生产构建 |
| `pnpm preview` | 预览构建 |
| `pnpm lint` | ESLint 检查 |
| `pnpm lint:fix` | ESLint 自动修复 |
| `pnpm format` | Prettier 格式化 |
| `pnpm typecheck` | TypeScript 类型检查 |
| `pnpm test` | 运行测试 |

---

**文档版本**: 2.2
**最后更新**: 2026-02-05
**基于 PRD**: 2.0
**基于 TECH-DESIGN**: 2.0
