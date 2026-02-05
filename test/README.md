# Qwen Thinking Mode Test

此目录包含用于验证 Qwen 模型思考模式（Thinking Chain）的测试脚本。

## 文件列表

- `test_qwen_thinking.js`: 独立的 Node.js 测试脚本，用于直接调用 Qwen API 并验证是否返回 `reasoning_content`。

## 如何运行

确保你已经在项目根目录下配置了 `.env.local` 文件，并设置了 `VITE_QWEN_API_KEY`。

在终端中运行以下命令：

```bash
node test/test_qwen_thinking.js
```

## 预期结果

如果配置正确且 API 支持，控制台应输出类似以下内容：

```
Testing Qwen Thinking Mode...
Request Body: { ... }
[Thinking] ... (思考过程内容) ...
... (正式回答内容) ...

Test completed.
✅ SUCCESS: Reasoning content received.
```

如果未接收到思考内容，将显示失败信息。
