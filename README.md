# 法律审查智能助手

基于 AI 的法律文档审查系统，通过 LLM 技术辅助用户快速识别合同和政策文件中的法律风险。

## 功能特性

- 📄 **文档上传与解析**（Word/PDF/TXT/MD）- 纯客户端解析，保护隐私
- 🔍 **智能合同审查** - 初审识别风险 + 复审优化建议
- 📋 **政策文件审查** - 合规性分析与条款建议
- 🤖 **智能搜索补充资料** - 自动分析文档并从本地知识库检索相关法规
- ⚙️ **多模型支持** - DeepSeek / Qwen 3-Max 双模型可选
- 📊 **结构化展示** - 分类风险等级与改进建议
- 💭 **思考链展示** - 查看 AI 推理过程
- 📚 **历史记录管理** - 本地存储审查历史

## 技术栈

- **前端框架**: React 18 + TypeScript
- **构建工具**: Vite 5
- **样式方案**: Tailwind CSS 3.4
- **状态管理**: Zustand + React Query
- **文档解析**: mammoth.js (Word) + pdf.js (PDF)
- **Markdown**: react-markdown + remark-gfm

## 快速开始

### 1. 安装依赖

```bash
pnpm install
```

### 2. 配置环境变量

复制 `.env.local.example` 为 `.env.local`：

```bash
copy .env.local.example .env.local
```

编辑 `.env.local` 填入你的 API Key：

```bash
# 必需：LLM API Key（至少配置一个）
VITE_DEEPSEEK_API_KEY=your_deepseek_api_key
VITE_QWEN_API_KEY=your_qwen_api_key

# 可选：自定义 API 基础地址
VITE_DEEPSEEK_BASE_URL=https://api.deepseek.com
VITE_QWEN_BASE_URL=https://dashscope.aliyuncs.com/compatible-mode/v1
```

### 3. 启动开发服务器

```bash
pnpm dev
```

访问 http://localhost:5173

### 4. 构建生产版本

```bash
pnpm build
```

构建输出位于 `dist/` 目录。

## 项目结构

```
src/
├── components/
│   ├── common/         # 通用组件 (Button, Card, Select)
│   ├── layout/         # 布局组件 (Sidebar, Header, MainLayout)
│   ├── upload/         # 文件上传 (FileUploader, UploadConfig)
│   ├── review/         # 审查组件 (ReviewProgress, ReviewResult)
│   └── settings/       # 设置面板 (ModelSelector, ParameterSlider)
├── pages/              # 页面组件 (Home, Review, Result)
├── hooks/              # 自定义 Hooks
│   ├── useReviewFlow.ts      # 主审查流程
│   ├── useAutoSearch.ts      # 智能搜索流程
│   ├── useParseDocument.ts   # 文档解析
│   └── useInitialReview.ts   # 初审
├── stores/             # Zustand 状态管理
│   ├── reviewStore.ts        # 审查状态
│   ├── autoSearchStore.ts    # 智能搜索状态
│   ├── configStore.ts        # 配置状态
│   └── historyStore.ts       # 历史记录
├── services/
│   ├── llm/           # LLM 服务封装
│   ├── parser/        # 文档解析服务
│   └── agent/         # 智能搜索 Agent
├── templates/          # 提示词模板 (.md 文件)
├── types/              # TypeScript 类型定义
├── utils/              # 工具函数
└── constants/          # 常量定义
```

## 开发命令

```bash
# 启动开发服务器
pnpm dev

# 类型检查
pnpm typecheck

# 代码检查
pnpm lint
pnpm lint:fix

# 代码格式化
pnpm format

# 构建生产版本
pnpm build

# 预览生产构建
pnpm preview
```

## 审查流程

```
文档上传 → 解析内容 → [智能搜索] → 初审分析 → 复审优化 → 结果展示
              ↓           ↓            ↓           ↓
            错误处理    错误处理      错误处理    错误处理
```

1. **上传文档** - 支持 Word、PDF、TXT、Markdown
2. **解析内容** - 客户端解析，不上传服务器
3. **智能搜索**（可选）- 自动分析文档并从本地知识库检索相关法规政策
4. **初审** - AI 识别法律风险点和问题（结合搜索结果）
5. **复审** - 基于初审结果给出改进建议
6. **查看结果** - 结构化展示，支持思考链查看

## ⚠️ 重要说明

### 安全性

- **纯前端应用**：API Key 存储在浏览器本地，对最终用户可见
- **建议用途**：定位为"用户自备 API Key 的本地工具"
- **如需保护 Key**：必须引入后端代理层，统一管理和转发请求

### 存储限制

- LocalStorage 限制约 5-10MB
- 审查历史仅保留元数据（文件名、时间、类型）
- 详细审查结果可选择性导出保存

### 模型配置建议

| 用途     | 推荐模型               | Temperature |
| -------- | ---------------------- | ----------- |
| 合同审查 | DeepSeek-R1 / Qwen-Max | 0.3 - 0.5   |
| 政策审查 | DeepSeek-R1 / Qwen-Max | 0.3 - 0.5   |

## 相关文档

- [开发规范 (AGENTS.md)](./AGENTS.md) - AI 开发代理工作指南
- [PRD v2.0](./docs/PRD.md) - 产品需求文档
- [技术设计文档](./docs/TECH-DESIGN.md) - 架构设计文档

## 许可证

MIT License

---

**最新更新**: 2026-02-06  
**版本**: 1.0.0
