# AI Agent Instructions

**Project**: Legal Review Assistant - React 18 + TypeScript + Vite + Tailwind + pnpm

## Commands

| Command          | Description                         |
| ---------------- | ----------------------------------- |
| `pnpm install`   | Install dependencies                |
| `pnpm dev`       | Start dev server (port 3000)        |
| `pnpm build`     | Production build (tsc + vite build) |
| `pnpm preview`   | Preview production build            |
| `pnpm lint`      | Run ESLint                          |
| `pnpm lint:fix`  | Auto-fix ESLint issues              |
| `pnpm format`    | Prettier formatting                 |
| `pnpm typecheck` | TypeScript check (tsc --noEmit)     |

**Testing**: No test runner configured. To add tests, install vitest or jest and update this section with `pnpm test` and `pnpm test:watch` commands.

## Project Structure

```
src/
├── components/     # React components (common, layout, review, settings, upload)
├── pages/          # Page components (Home, Review, Result)
├── hooks/          # Custom React hooks
├── stores/         # Zustand state management
├── services/       # LLM integration, document parsing, agent
├── query/          # React Query config
├── types/          # TypeScript definitions
├── utils/          # Utility functions
├── constants/      # Constants
└── templates/      # Prompt templates (.md)
```

## Code Style

### TypeScript

- Strict mode enabled (tsconfig.json)
- Prefer `interface` for objects, `type` for unions
- Avoid `any`; use `unknown` when unsure
- Explicit return types on functions
- No unused locals/parameters (compiler enforced)

### Naming

| Type          | Convention        | Example            |
| ------------- | ----------------- | ------------------ |
| Components    | PascalCase        | `ReviewResult.tsx` |
| Hooks         | use + camelCase   | `useReviewFlow.ts` |
| Services      | camelCase         | `llmService.ts`    |
| Types         | PascalCase        | `ReviewRecord`     |
| Constants     | SCREAMING_SNAKE   | `MAX_FILE_SIZE`    |
| Boolean props | is/has/can prefix | `isLoading`        |

### Import Order

```typescript
// 1. React/Third-party
import React from 'react';
import { useQuery } from '@tanstack/react-query';
// 2. Absolute imports (@/)
import { Button } from '@/components/common';
import { useReviewStore } from '@/stores';
// 3. Relative imports
import { ReviewPanel } from './ReviewPanel';
// 4. Types
import type { ReviewRecord } from '@/types';
```

### Prettier Config

```json
{
  "semi": true,
  "tabWidth": 2,
  "printWidth": 100,
  "singleQuote": true,
  "trailingComma": "all",
  "jsxSingleQuote": false,
  "bracketSpacing": true
}
```

## Architecture

### State Management

| Type   | Solution            | Location  |
| ------ | ------------------- | --------- |
| Local  | useState/useReducer | Component |
| Server | React Query         | `query/`  |
| Global | Zustand             | `stores/` |

### Error Handling

- Use `try/catch` for async operations
- Early returns to avoid deep nesting
- User-friendly messages (no sensitive details)
- Log errors with context

## Component Guidelines

- Function components + Hooks only
- Keep under 150 lines (split if larger)
- Props destructuring in parameters
- Co-locate tests: `Component.tsx` + `Component.test.tsx`
- Use `React.memo` for expensive renders
- Debounce input (≥300ms)

```typescript
export const Button: React.FC<ButtonProps> = ({
  children,
  variant = 'primary',
  loading = false,
  ...props
}) => {
  /* ... */
};
```

## Git Workflow

- **Platform**: Windows 11 + Git Bash
- **User**: guanyugangstar@outlook.com
- **Commits**: Conventional (`feat:`, `fix:`, `chore:`, `docs:`, `style:`, `refactor:`)

## Key Notes

**Path Aliases**: Use `@/` for all `src/` imports: `import { Button } from '@/components/common';`

**Document Parsing**: Word: `mammoth.js`, PDF: `pdfjs-dist`, Text: FileReader. Client-side only for privacy.

**LLM Integration**: Entry: `services/llm/index.ts`. Supports DeepSeek + Qwen via SSE streaming.

**Auto Search Agent**: Entry: `services/agent/autoSearchAgent.ts`. Analyzes documents and retrieves regulations from knowledge base.

**Review State Machine**:

```
idle → parsing → [searching] → initial → final → completed
       ↓           ↓            ↓         ↓
     error       error        error     error
```

- `searching` state only appears when `enableAutoSearch` is true

**Auto Search State Machine**:

```
analyzing → searching → synthesizing → completed
    ↓           ↓            ↓
  error       error        failed
```

## Environment Variables

Create `.env.local`:

```bash
VITE_DEEPSEEK_API_KEY=your_key
VITE_QWEN_API_KEY=your_key
VITE_DEEPSEEK_BASE_URL=https://api.deepseek.com
VITE_QWEN_BASE_URL=https://dashscope.aliyuncs.com/compatible-mode/v1
```

**Security**: Pure frontend app - API keys are visible to users.
