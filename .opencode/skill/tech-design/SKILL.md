---
name: tech-design
description: Use when have product requirements document (PRD) and need to create technical architecture document, or when user asks for technical design, technology stack selection, or implementation planning
---

# Tech Design Skill

## Overview
根据产品需求文档（PRD）生成技术设计文档（TECH-DESIGN.md）。核心原则：**技术方案必须与项目规模和约束条件匹配，避免过度设计。**

## When to Use

```dot
digraph when_flowchart {
    "有 PRD?" [shape=diamond];
    "需要技术设计?" [shape=diamond];
    "使用 tech-design 技能" [shape=box];
    "考虑其他方法" [shape=box];

    "有 PRD?" -> "需要技术设计?" [label="是"];
    "需要技术设计?" -> "使用 tech-design 技能" [label="是"];
    "需要技术设计?" -> "考虑其他方法" [label="否"];
    "有 PRD?" -> "考虑其他方法" [label="否"];
}
```

**使用场景：**
- 有 PRD 需要转化为技术设计文档
- 用户要求技术设计、技术选型、架构规划
- 需要定义技术栈、项目结构、数据模型、关键技术点
- 需要生成 TECH-DESIGN.md 文件

**不使用场景：**
- 直接实现代码（使用 planner 或实现技能）
- 只需要简单技术建议
- 没有 PRD 作为输入依据

## Technology Selection Matrix

| 项目类型 | 用户规模 | 技术栈建议 |
|----------|----------|------------|
| **个人工具** | 单用户 | 前端 + LocalStorage/IndexedDB，无需后端 |
| **简单 Web 应用** | <100 用户 | React/Vue + Serverless/Edge Functions |
| **企业应用** | <10,000 用户 | Next.js + Node.js/Python + PostgreSQL |
| **高并发系统** | >10,000 用户 | Go/Rust + PostgreSQL + Redis + Kubernetes |

**关键约束：**
- "无需后端服务" → 选前端方案 + 本地存储
- "实时通信" → 必须选 WebSocket
- "高并发" → 必须选 Go/Rust + Redis
- "轻量级部署" → 优先选 Serverless 或静态托管

## Project Structure Templates

**前端（简单项目）：**
```
src/
  components/     # 可复用组件
  pages/          # 路由页面
  hooks/          # 自定义 Hooks
  utils/          # 工具函数
  types/          # 类型定义
  api/            # API 调用
  stores/         # 状态管理
```

**全栈（域划分 - 推荐）：**
```
src/
  shared/         # 共享代码（前后端共用）
    types/        # TypeScript 类型定义
    utils/        # 工具函数
    constants/    # 常量定义

  frontend/       # 前端域
    components/   # React/Vue 组件
    pages/        # 页面组件
    hooks/        # 自定义 Hooks
    stores/       # 状态管理
    api/          # API 调用封装

  backend/        # 后端域
    controllers/  # 控制器层（处理请求）
    services/     # 业务逻辑层
    models/       # 数据模型定义
    repositories/ # 数据访问层
    middleware/   # 中间件
    routes/       # 路由定义
```

## Data Model Standards

**必选字段：**
- `id`: 唯一标识（UUID/自增）
- `created`/`updated`: 时间戳字段

**关系标记：**
- 一对一：`relatedEntityId`
- 一对多：子实体中添加 `parentId`
- 多对多：创建中间表 `entity1_entity2`

## Output Format

```markdown
# [项目名称] 技术设计

## 技术栈
- 前端：[技术选择]
- 后端：[技术选择或"无"]
- 数据库：[技术选择或"LocalStorage/IndexedDB"]
- 部署：[部署方案]

## 项目结构
[目录树代码块，每个目录一行注释说明]

## 数据模型
[实体名称]
- 字段名: 类型（可选/必填，约束）
- ... [其他字段]

## 关键技术点
1. [技术点名称]
   - 实现方案：[简要描述]
   - 选理由：[为什么选这个方案]
```

## Common Rationalizations

| 常见理由 | 现实 |
|----------|------|
| "简单应用也需要完整后端" | 单用户工具用 LocalStorage 足够，后端增加复杂度和成本 |
| "用最新技术会更好" | 成熟稳定的技术更可靠，新技术风险高 |
| "架构越项目越" | 符合当前需求的架构才是好架构，过度设计浪费资源 |
| "反正以后可能扩展" | YAGNI 原则：不需要的现在不做 |
| "数据库更专业" | 小规模数据用本地存储更快更简单 |

## Red Flags - Don't Do This

| 禁止行为 | 正确做法 |
|----------|----------|
| 简单应用选 Electron | 用 React + LocalStorage |
| 个人工具用数据库 | 用 LocalStorage/IndexedDB |
| 输出具体代码实现 | 只描述架构方案 |
| 忽略 PRD 中的约束条件 | 严格遵守约束（如"无需后端"） |
| 过度复杂的项目结构 | 用标准模板，按需调整 |
| 选择未验证的新技术 | 优先成熟稳定的技术栈 |

**违反这些意味着：重新评估技术选型，遵循最小可用方案原则。**

## Quality Checklist

- [ ] 技术栈与项目规模匹配
- [ ] 遵守 PRD 中的约束条件
- [ ] 数据模型包含 id + 时间戳字段
- [ ] 关键技术点 5-8 个
- [ ] 没有具体代码实现
- [ ] 目录结构清晰有注释
- [ ] 部署方案明确可行
