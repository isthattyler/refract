# AGENTS.md - Development Guide for Refract

## Build Commands

```bash
# Development (concurrent client + server)
npm run dev              # Starts both servers (client:3000, server:3001)
npm run dev:client       # Vite dev server only
npm run dev:server       # Express server only

# Production
npm run build            # Builds client (dist/) + server (server/dist/)
npm run build:client     # Client only
npm run build:server     # Server only
npm start                # Run production server (Express serves everything)

# Testing
npm test                 # Run Vitest tests
npm run test:ui          # Vitest with UI

# Linting
npm run lint             # ESLint check
```

## Project Conventions

### File Naming

- **Components**: PascalCase (e.g., `PromptCard.tsx`)
- **Hooks**: camelCase with `use` prefix (e.g., `usePromptGeneration.ts`)
- **Utilities**: camelCase (e.g., `system-prompt-builder.ts`)
- **Types**: PascalCase in `shared/types.ts` and `src/types/index.ts`
- **Constants**: UPPER_CASE in `lib/constants.ts`
- **Tests**: Same name as source with `.test` suffix (e.g., `utils.test.ts`)
- **Server routes**: camelCase (e.g., `generate.ts`)

### Directory Structure

```
refract/
├── src/                    # Client React app
│   ├── components/         # React components (organized by feature)
│   ├── hooks/              # Custom React hooks
│   ├── lib/                # Utilities, constants, DB, theme
│   ├── stores/             # Zustand state stores
│   ├── types/              # TypeScript type definitions
│   └── main.tsx            # App entry point
├── server/                 # Express backend
│   ├── src/
│   │   ├── routes/         # API route handlers
│   │   ├── lib/            # Server utilities (shared logic)
│   │   └── index.ts        # Express entry point
│   └── tsconfig.json
├── shared/                 # Shared types between client & server
│   └── types.ts
└── package.json
```

### Component Structure

```tsx
import { useState } from 'react';
import { SomeType } from '@/types';
import { SomeComponent } from '@/components/feature';

interface Props {
  value: string;
  onChange: (value: string) => void;
}

export function ComponentName({ value, onChange }: Props) {
  // 1. Hooks
  const [localState, setLocalState] = useState();
  
  // 2. Event handlers
  const handleClick = () => {};
  
  // 3. Effects
  useEffect(() => {}, []);
  
  // 4. Render
  return (
    <div>
      {/* JSX */}
    </div>
  );
}
```

### State Management Patterns

#### Zustand Store (Global State)

```typescript
// src/stores/app-store.ts
import { create } from 'zustand';
import { persist } from 'zustand/middleware';

interface AppState {
  selectedModel: string;
  apiKey: string | null;  // Ephemeral - NEVER persisted
  setSelectedModel: (model: string) => void;
  setApiKey: (key: string | null) => void;
}

export const useAppStore = create<AppState>()(
  persist(
    (set) => ({
      selectedModel: 'default',
      apiKey: null,  // Session-only, cleared on close
      setSelectedModel: (model) => set({ selectedModel: model }),
      setApiKey: (key) => set({ apiKey: key }),
    }),
    {
      name: 'refract-settings',
      partialize: (state) => ({
        selectedModel: state.selectedModel,
        // apiKey is INTENTIONALLY excluded - never persisted to localStorage
      }),
    }
  )
);
```

**Usage in components**:
```typescript
const selectedModel = useAppStore((state) => state.selectedModel);
const setSelectedModel = useAppStore((state) => state.setSelectedModel);
```

#### TanStack Query (Server State)

```typescript
// src/hooks/usePromptGeneration.ts
import { useMutation } from '@tanstack/react-query';

export function usePromptGeneration() {
  const mutation = useMutation({
    mutationFn: async (options) => {
      const response = await fetch('/api/generate', {
        method: 'POST',
        body: JSON.stringify(options),
      });
      return response.json();
    },
    onSuccess: (data) => { /* Handle success */ },
    onError: (error) => { /* Handle error */ },
  });

  return {
    generate: mutation.mutate,
    isGenerating: mutation.isPending,
    error: mutation.error,
  };
}
```

### Server Route Pattern

```typescript
// server/src/routes/generate.ts
import { Router, Request, Response } from 'express';
import { generateText } from 'ai';
import { createOpenAICompatible } from '@ai-sdk/openai-compatible';
import { createAnthropic } from '@ai-sdk/anthropic';
import { GenerateRequest, GenerateResponse } from '@shared/types';

const router = Router();

router.post('/generate', async (req: Request<{}, {}, GenerateRequest & { apiKey?: string }>, res: Response) => {
  const { originalPrompt, targetModel, optimizerModel, apiKey } = req.body;
  
  // Priority: client-provided key > server env key
  const key = apiKey || process.env.OPENCODE_GO_API_KEY;
  
  if (!key) {
    return res.status(401).json({ 
      error: 'API key required',
      type: 'missing_key'
    });
  }
  
  // Create provider per-request with appropriate key
  const isAnthropic = optimizerModel.startsWith('minimax-');
  const provider = isAnthropic 
    ? createAnthropic({ apiKey: key, baseURL: 'https://opencode.ai/zen/go/v1' })
    : createOpenAICompatible({ name: 'opencode-go', apiKey: key, baseURL: 'https://opencode.ai/zen/go/v1' });
  
  const { text } = await generateText({
    model: provider(optimizerModel),
    system: buildSystemPrompt(targetModel),
    messages: [{ role: 'user', content: originalPrompt }],
    maxTokens: 2000,
  });
  
  const result = JSON.parse(text) as GenerateResponse;
  res.json(result);
});

export default router;
```

**Key Points**:
- Accept `apiKey` from client request body
- Fall back to `process.env.OPENCODE_GO_API_KEY` if not provided
- Return 401 with `type: 'missing_key'` if no key available
- Create AI SDK provider per-request with the appropriate key

### Shared Types

Types used by both client and server live in `shared/types.ts`:

```typescript
// shared/types.ts
export interface GenerateRequest {
  originalPrompt: string;
  targetModel: TargetModelId;
  optimizerModel: OptimizerModelId;
}

export interface GenerateResponse {
  versions: OptimizedVersion[];
}
```

**Import in server**:
```typescript
import { GenerateRequest } from '@shared/types';
```

**Import in client**:
```typescript
import { GenerateResponse } from '@/types'; // Re-exported from shared
```

### IndexedDB Operations

```typescript
// lib/db.ts
import { openDB } from 'idb';

export async function getDB() {
  return openDB('refract-db', 1, {
    upgrade(db) {
      db.createObjectStore('history', { keyPath: 'id', autoIncrement: true });
    },
  });
}

export async function addToHistory(entry: HistoryEntry) {
  const db = await getDB();
  return db.add('history', entry);
}
```

**Best practices**:
- Always use `getDB()` to get instance
- Wrap operations in try/catch
- Use transactions for bulk operations
- Prune history to prevent quota issues

## Testing Strategy

### Unit Tests

Test pure functions (utilities, parsers, builders):

```typescript
// tests/unit/json-extractor.test.ts
import { describe, it, expect } from 'vitest';
import { extractJsonFromMarkdown } from '@/api/parsers/json-extractor';

describe('extractJsonFromMarkdown', () => {
  it('extracts JSON from markdown code block', () => {
    const input = '```json\n{"test": true}\n```';
    const result = extractJsonFromMarkdown(input);
    expect(result).toBe('{"test": true}');
  });
});
```

### Integration Tests

Test hooks with mocked dependencies:

```typescript
// tests/integration/usePromptGeneration.test.ts
import { renderHook, waitFor } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { usePromptGeneration } from '@/hooks/usePromptGeneration';

const queryClient = new QueryClient();

function wrapper({ children }) {
  return (
    <QueryClientProvider client={queryClient}>
      {children}
    </QueryClientProvider>
  );
}

it('generates prompts successfully', async () => {
  const { result } = renderHook(() => usePromptGeneration(), { wrapper });
  
  result.current.generate({
    originalPrompt: 'test',
    targetModel: 'claude',
    optimizerModel: 'qwen3.5-plus',
  });
  
  await waitFor(() => expect(result.current.isGenerating).toBe(false));
});
```

## Adding New Features

### 1. New Target Model

**Files to modify**:
- `shared/types.ts`: Add to `TargetModelId` type
- `src/lib/constants.ts`: Add to `TARGET_MODELS` array
- `server/src/lib/system-prompt-builder.ts`: Add model guide
- `src/lib/system-prompt-builder.ts`: Add model guide (if not shared)

### 2. New Optimizer Model

**Files to modify**:
- `shared/types.ts`: Add to `OptimizerModelId` type
- `src/lib/constants.ts`: Add to `OPTIMIZER_MODELS` array
- `server/src/routes/generate.ts`: Update provider routing if needed

### 3. New API Endpoint

**Steps**:
1. Create `server/src/routes/new-endpoint.ts`
2. Define route handler with Express Router
3. Import and use in `server/src/index.ts`
4. Update client hook to call new endpoint

### 4. New UI Component

**Steps**:
1. Create file in appropriate `components/` subdirectory
2. Define TypeScript interface for props
3. Implement component with Tailwind classes
4. Export from `index.ts` in same directory
5. Import and use in parent components

## Code Quality

### ESLint Rules

- Strict TypeScript (`strict: true` in tsconfig)
- No unused locals/parameters
- No fallthrough in switch cases
- React hooks rules enforced

### Formatting

- Single quotes for strings
- Semicolons required
- 2-space indentation
- Max line length: 120 characters

### Type Safety

- No `any` type (use `unknown` if necessary)
- All function parameters typed
- All state typed
- Use discriminated unions for error types

## Debugging

### Common Issues

**Server won't start**:
- Check port 3001 is not in use
- Verify `.env` exists with `OPENCODE_GO_API_KEY`
- Run `npm run dev:server` to see server errors

**Client can't connect**:
- In dev: Vite proxy should forward `/api` to `localhost:3001`
- Check browser console for network errors
- Verify server is running: `curl http://localhost:3001/api/health`

**Component not re-rendering**:
- Check if state is being updated immutably
- Verify Zustand store updates are triggering re-renders
- Use React DevTools to inspect component tree

**IndexedDB errors**:
- Open DevTools → Application → IndexedDB to inspect data
- Check for quota exceeded errors
- Clear database and retry

### Logging

**Server**:
```typescript
console.log('Generate request:', req.body);
console.error('Generate error:', error);
```

**Client** (development only):
```typescript
if (import.meta.env.DEV) {
  console.log('Debug info:', data);
}
```

## Deployment

### Environment Variables (Production)

```env
OPENCODE_GO_API_KEY=production_key
PORT=80  # or 443 with HTTPS
NODE_ENV=production
```

### Build Process

```bash
# 1. Install dependencies
npm install

# 2. Build both client and server
npm run build

# 3. Start production server
npm start
```

### Production Checklist

- [ ] `OPENCODE_GO_API_KEY` set in environment
- [ ] `NODE_ENV=production`
- [ ] Build succeeds: `npm run build`
- [ ] Server starts: `npm start`
- [ ] Health check passes: `curl http://localhost/api/health`
- [ ] CORS disabled for production (default in `server/src/index.ts`)

## Performance Optimization

### When to Optimize

- Component re-renders > 50 times per interaction
- List rendering > 100 items
- Large IndexedDB queries blocking UI

### Techniques

1. **Memoization**: `useMemo`, `useCallback` for expensive computations
2. **Virtualization**: For long lists (future: `react-window`)
3. **Code splitting**: For large routes (future: `React.lazy`)
4. **Server caching**: Cache AI responses (future: Redis)

## AI SDK Integration

### Provider Selection

```typescript
// server/src/routes/generate.ts
const isAnthropic = optimizerModel.startsWith('minimax-');
const provider = isAnthropic 
  ? createAnthropic({ apiKey, baseURL })
  : createOpenAICompatible({ apiKey, baseURL });
```

### Streaming (Future)

```typescript
import { streamText } from 'ai';

const result = streamText({
  model: provider(optimizerModel),
  messages: [...],
});

for await (const chunk of result.textStream) {
  // Send to client via SSE
}
```

## Support

For issues or questions:
1. Check existing GitHub issues
2. Review DESIGN.md for architecture details
3. Inspect browser/server console for errors
4. Test with different models/endpoints
