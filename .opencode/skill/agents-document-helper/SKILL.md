---
name: agents-document-helper
description: Use when generating standardized development instruction documentation that includes project overview, coding standards, testing requirements, code style guidelines, and project-specific considerations
---

# 项目开发规范文档生成器

## 概述

根据项目描述和技术栈信息，生成标准化的项目开发规范文档（AGENTS.md 或 CLAUDE.md），包含项目概述、开发规范、测试要求、代码风格和注意事项等核心章节。

## 核心原则

将非结构化的项目信息转换为标准化的开发规范文档，确保后续 AI 实例能够准确理解项目规范、技术栈要求和代码质量标准。

## 何时使用

```dot
digraph when_to_use {
    "Need dev standards doc?" [shape=diamond];
    "Project info available?" [shape=diamond];
    "Generate standards doc" [shape=box];
    "Request more info" [shape=box];

    "Need dev standards doc?" -> "Project info available?" [label="yes"];
    "Project info available?" -> "Generate standards doc" [label="yes"];
    "Project info available?" -> "Request more info" [label="no"];
}
```

- 用户需要生成包含开发规范的 `AGENTS.md` 或 `CLAUDE.md` 文件
- 提供了项目描述、技术栈和开发要求
- 需要将非结构化信息转换为标准化开发规范

## 何时不用

- 仅仅编辑现有的文档文件
- 不生成新的开发规范文档
- 信息过于模糊，无法提取有效内容

## 标准文档结构

### 章节优先级

| 优先级 | 章节 | 说明 |
|--------|------|------|
| **必选** | 项目概述 | 项目名称、简介、目标用户 |
| **必选** | 技术栈 | 前端、后端、数据库、工具链 |
| **必选** | 开发规范 | 架构模式、目录结构、API 设计 |
| **必选** | 测试要求 | 测试策略、覆盖率要求、测试工具 |
| **必选** | 注意事项 | 特殊约束、性能要求、安全要求 |
| **推荐** | 代码风格 | 命名规范、格式化规则、Lint 配置 |
| **推荐** | Git 工作流 | 分支策略、Commit 规范、PR 流程 |

### 内容提取矩阵

| 信息类别 | 提取内容 | 输出章节 |
|----------|----------|----------|
| **项目元数据** | 项目名称、简介、目标用户、部署环境 | 项目概述 |
| **技术栈** | 前端框架、后端语言、数据库、工具链 | 技术栈 |
| **架构规范** | 架构模式、目录结构、模块划分 | 开发规范 |
| **代码规范** | 命名规范、格式化规则、Lint 配置 | 代码风格 |
| **质量要求** | 测试策略、覆盖率、性能指标 | 测试要求 |
| **流程规范** | 分支策略、Commit 规范、PR 流程 | Git 工作流 |
| **特殊约定** | 禁用模式、性能约束、安全要求 | 注意事项 |

## 快速参考

### 命名规范速查表

| 类型 | 规范 | 示例 |
|------|------|------|
| 组件/类 | PascalCase | `UserProfile`, `DataTable` |
| 函数/方法 | camelCase | `getUserData`, `handleSubmit` |
| 常量 | UPPER_SNAKE_CASE | `MAX_RECORDS`, `API_BASE_URL` |
| 接口 | IPascalCase | `IUserRecord`, `IApiResponse` |
| 类型别名 | PascalCase | `UserId`, `ApiConfig` |
| 文件/目录 | kebab-case | `user-profile.tsx`, `api-utils.ts` |

### 输出格式检查清单

- [ ] 结构完整性：包含所有必要章节
- [ ] 内容准确性：与输入信息一致
- [ ] 格式规范性：符合 Markdown 标准
- [ ] 可读性：层次清晰，易于扫描
- [ ] 可操作性：指令明确，无歧义

## 输出示例

### 项目概述示例

```markdown
## 项目概述

**项目名称**: 个人记账应用

**项目简介**: 一个简洁的个人记账应用，帮助用户记录和分析日常收支情况。

**目标用户**: 个人用户，需要简单记录日常收支的人群

**部署环境**: 纯前端应用，部署在静态托管服务
```

### 技术栈示例

```markdown
## 技术栈

- **前端框架**: React 18 + TypeScript 5
- **构建工具**: Vite 5
- **样式方案**: Tailwind CSS 3
- **状态管理**: Zustand
- **数据存储**: LocalStorage
- **代码质量**: ESLint + Prettier
```

### 开发规范示例

```markdown
## 开发规范

### 架构模式
- 采用组件化架构，组件按功能域组织
- 使用 Container/Presentational 组件分离模式

### 目录结构
```
src/
  components/     # 可复用组件
  pages/          # 页面组件
  hooks/          # 自定义 Hooks
  stores/         # 状态管理
  utils/          # 工具函数
  types/          # TypeScript 类型定义
```

### API 设计
- 使用自定义 Hook 封装数据获取逻辑
- 统一错误处理和数据转换
```

### 代码风格示例

```markdown
## 代码风格

### 命名规范
- 组件名：PascalCase (UserProfile)
- 函数名：camelCase (getUserData)
- 常量：UPPER_SNAKE_CASE (MAX_RECORDS)
- 接口：IPascalCase (IUserRecord)

### 格式化规则
- 缩进：2 空格
- 引号：单引号
- 分号：必需
- 行宽：100 字符

### ESLint 配置
- 使用 @typescript-eslint/recommended
- 开启 no-unused-vars 规则
- 开启 prefer-const 规则
```

### 测试要求示例

```markdown
## 测试要求

### 测试策略
- 单元测试：使用 Vitest 测试工具函数和 Hooks
- 组件测试：使用 React Testing Library 测试组件
- E2E 测试：使用 Playwright 测试关键用户流程

### 覆盖率要求
- 语句覆盖率：≥ 80%
- 分支覆盖率：≥ 75%
- 函数覆盖率：≥ 85%

### 测试工具
- Vitest：单元测试框架
- React Testing Library：组件测试
- Playwright：端到端测试
- @testing-library/jest-dom：DOM 断言

### 手动测试要求
- 每个功能完成后进行手动测试验证
- 确保数据正确存储和读取
- 测试各种边界情况（空数据、超长输入、特殊字符）
- 验证移动端适配效果
```

### 注意事项示例

```markdown
## 注意事项

### 性能约束
- 首屏加载时间 < 3s
- 路由切换 < 300ms
- 避免不必要的重渲染

### 安全要求
- 所有用户输入需验证
- 防止 XSS 攻击
- 敏感数据不存储在 LocalStorage

### 兼容性
- 支持 Chrome 90+, Firefox 88+, Safari 14+
- 移动端响应式适配
- 不使用实验性 CSS 特性

### 禁用模式
- 避免使用 any 类型
- 不使用类组件（使用函数组件 + Hooks）
- 不使用 Redux（使用 Zustand）

### 开发原则
- 保持代码简洁，避免过度设计
- 优先实现核心功能，再考虑扩展
- 确保移动端良好体验
- 持续重构，保持代码质量
```

## 常见错误

| 错误 | 修正 |
|------|------|
| 信息不足无法生成 | 要求用户提供更详细的项目描述 |
| 章节缺失 | 确保包含所有必选章节 |
| 格式不规范 | 按照标准模板输出 |
| 指令有歧义 | 确保每条指令都清晰明确 |

## 交付检查

生成完成后，请确认：

- [ ] 输出是完整的开发规范文档格式
- [ ] 包含项目概述、技术栈、开发规范、代码风格、测试要求、注意事项等核心章节
- [ ] 所有提取的信息准确
- [ ] 格式规范，易于阅读
- [ ] 无语法错误
- [ ] 可直接使用
