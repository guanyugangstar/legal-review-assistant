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
