# AI Agent Instructions

**Project**: Legal Review Assistant - AI-powered legal document review system
**Stack**: React 18 + TypeScript + Vite + Tailwind CSS + pnpm
**Last Updated**: 2026-02-06

---

## Commands

| Command          | Description              |
| ---------------- | ------------------------ |
| `pnpm install`   | Install dependencies     |
| `pnpm dev`       | Start dev server         |
| `pnpm build`     | Production build         |
| `pnpm preview`   | Preview production build |
| `pnpm lint`      | Run ESLint               |
| `pnpm lint:fix`  | Auto-fix ESLint issues   |
| `pnpm format`    | Run Prettier formatting  |
| `pnpm typecheck` | TypeScript type check    |

**Note**: No test runner configured yet. Add `vitest` or `jest` to enable testing.

---

## Project Structure

```
src/
├── components/          # React components
│   ├── common/         # Button, Card, Select, etc.
│   ├── layout/         # Sidebar, Header, MainLayout
│   ├── review/         # ReviewProgress, ReviewResult
│   ├── settings/       # ModelSelector, ParameterSlider
│   └── upload/         # FileUploader, UploadConfig
├── pages/              # Page components (Home, Review, Result)
├── hooks/              # Custom React hooks (useReviewFlow, etc.)
├── stores/             # Zustand state management
├── services/           # Pure technical services
│   ├── llm/           # LLM API integration
│   └── parser/        # Document parsing
├── query/              # React Query configuration
├── types/              # TypeScript type definitions
├── utils/              # Utility functions
├── constants/          # Constants
└── templates/          # Prompt templates (.md files)
```

---

## Code Style

### TypeScript

- Use strict mode
- Prefer `interface` over `type` for objects
- Avoid `any`; use `unknown` when unsure
- Explicit return types on functions

### Naming

| Type             | Convention      | Example            |
| ---------------- | --------------- | ------------------ |
| Components       | PascalCase      | `ReviewResult.tsx` |
| Hooks            | use + camelCase | `useReviewFlow.ts` |
| Services         | camelCase       | `llmService.ts`    |
| Types/Interfaces | PascalCase      | `ReviewRecord`     |
| Utils            | camelCase       | `formatDate.ts`    |
| Constants        | SCREAMING_SNAKE | `MAX_FILE_SIZE`    |

### Import Order

```typescript
// 1. React/Third-party
import React from 'react';
import { useQuery } from '@tanstack/react-query';

// 2. Absolute imports
import { Button } from '@/components/common';
import { formatDate } from '@/utils';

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

## Architecture Principles

### State Management

| Type         | Solution            | Location  |
| ------------ | ------------------- | --------- |
| Local state  | useState/useReducer | Component |
| Server state | React Query         | `query/`  |
| Global state | Zustand             | `stores/` |

### Layer Responsibilities

- **Components**: UI rendering, user interaction
- **Hooks**: Business logic composition
- **Stores**: UI state, process state machines
- **Services**: Pure technical capabilities, external APIs

### Error Handling

- Use `try/catch` for async operations
- Early returns to avoid deep nesting
- User-friendly error messages (no sensitive details)
- Log errors with context

---

## Component Guidelines

- Function components + Hooks only
- Keep under 150 lines (split if larger)
- Props destructuring in function parameters
- Co-locate tests: `Component.tsx` + `Component.test.tsx`
- Use `React.memo` for expensive renders
- Debounce user input (≥300ms)

---

## Git Workflow

- **Platform**: Windows 11 + Git Bash
- **User**: guanyugangstar@outlook.com
- **Commits**: Conventional Commits (`feat:`, `fix:`, `chore:`, `docs:`, `style:`)
- **Approach**: Small, incremental commits; keep code working

---

## Key Implementation Notes

### Document Parsing

- Word: `mammoth.js`
- PDF: `pdf.js`
- Client-side only (privacy)

### LLM Integration

- Entry: `services/llm/index.ts`
- Supports DeepSeek + Qwen
- SSE streaming responses

### Templates

- Stored as `.md` files
- Load with Vite `?raw`
- Variables: `{{variableName}}`

### Review Flow State Machine

```
idle → parsing → initial → final → completed
       ↓          ↓         ↓
     error      error     error
```

---

## Security Notes

- Pure frontend app - API keys visible to users
- Environment variables prevent keys in repo only
- Position as "user-provided key tool"
- Add backend proxy if unified key management needed

---

## Environment Variables

```bash
VITE_DEEPSEEK_API_KEY=your_key
VITE_QWEN_API_KEY=your_key
VITE_DEEPSEEK_BASE_URL=https://api.deepseek.com
VITE_QWEN_BASE_URL=https://dashscope.aliyuncs.com/compatible-mode/v1
```

**Always use** `.env.local` (not committed to git)
