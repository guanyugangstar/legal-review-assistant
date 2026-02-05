# AGENTS.md 生成示例

```markdown
# 记账应用 AI 开发指令

## 项目概述
这是一个简洁的个人记账应用，帮助用户记录和分析日常收支。

## 技术栈
- **前端**: React 18, TypeScript 5, Tailwind CSS 3
- **状态管理**: Zustand
- **数据存储**: LocalStorage
- **构建工具**: Vite

## 开发规范
- 使用 TypeScript 严格模式
- 组件采用函数式组件 + Hooks
- 样式使用 Tailwind CSS utility classes
- 所有数据持久化到 LocalStorage

## 代码风格
- 使用 ESLint + Prettier
- 组件名：PascalCase (UserProfile)
- 函数名：camelCase (getUserData)
- 常量：UPPER_SNAKE_CASE (MAX_RECORDS)
- 接口：IPascalCase (IUserRecord)

## 测试要求

### 自动化测试
- 功能完成后调用 `webapp-testing` skill 进行页面测试
- 确保数据正确存储和读取
- 测试边界情况（空数据、超长输入、特殊字符）
- 验证移动端响应式布局

### 手动测试要求
- 每个功能完成后进行手动测试验证
- 确保数据正确存储和读取
- 测试各种边界情况（空数据、超长输入、特殊字符）
- 验证移动端适配效果

## Git 工作流
- 分支命名：`feature/功能名`
- Commit 格式：`feat: 描述` / `fix: 描述`
- PR 须通过代码审查

## 注意事项

### 开发原则
- 保持代码简洁，避免过度设计
- 优先实现核心功能，再考虑扩展
- 确保移动端良好体验
- 持续重构，保持代码质量

### 技术约束
- 不使用外部数据库，仅用 LocalStorage
- 优先使用函数组件 + Hooks
- 避免使用 any 类型
```
