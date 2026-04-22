# AGENTS.md - Development Guide for PromptForge

## Build Commands

```bash
# Development
npm run dev          # Start Vite dev server (port 3000)

# Production
npm run build        # TypeScript compile + Vite build
npm run preview      # Preview production build

# Testing
npm test             # Run Vitest tests
npm run test:ui      # Vitest with UI

# Linting
npm run lint         # ESLint check
```

## Project Conventions

### File Naming

- **Components**: PascalCase (e.g., `PromptCard.tsx`)
- **Hooks**: camelCase with `use` prefix (e.g., `usePromptGeneration.ts`)
- **Utilities**: camelCase (e.g., `system-prompt-builder.ts`)
- **Types**: PascalCase in `types/index.ts`
- **Constants**: UPPER_CASE in `lib/constants.ts`
- **Tests**: Same name as source with `.test` suffix (e.g., `utils.test.ts`)

### Directory Structure

```
src/
├── api/              # API layer (providers, parsers)
├── components/       # React components (organized by feature)
├── hooks/            # Custom React hooks
├── lib/              # Utilities, constants, DB setup
├── stores/           # Zustand state stores
├── types/            # TypeScript type definitions
└── main.tsx          # App entry point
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
// stores/app-store.ts
import { create } from 'zustand';
import { persist } from 'zustand/middleware';

interface AppState {
  selectedModel: string;
  setSelectedModel: (model: string) => void;
}

export const useAppStore = create<AppState>()(
  persist(
    (set) => ({
      selectedModel: 'default',
      setSelectedModel: (model) => set({ selectedModel: model }),
    }),
    {
      name: 'storage-key',
      partialize: (state) => ({ selectedModel: state.selectedModel }),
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
// hooks/usePromptGeneration.ts
import { useMutation } from '@tanstack/react-query';

export function usePromptGeneration() {
  const mutation = useMutation({
    mutationFn: async (options) => { /* API call */ },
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

### API Provider Pattern

All API providers implement `IPromptProvider`:

```typescript
// api/providers/interface.ts
export interface IPromptProvider {
  readonly name: string;
  generate(options: GenerateOptions): Promise<GenerateResponse>;
  supportsStreaming(modelId: string): boolean;
  stream?(options: GenerateOptions, onChunk: (chunk: string) => void): Promise<GenerateResponse>;
}
```

**Adding a new provider**:

1. Create new file: `api/providers/new-provider.ts`
2. Implement interface
3. Export and use in hooks

```typescript
// api/providers/new-provider.ts
import { IPromptProvider } from './interface';

export class NewProvider implements IPromptProvider {
  readonly name = 'New Provider';

  async generate(options: GenerateOptions): Promise<GenerateResponse> {
    // Implementation
  }

  supportsStreaming(modelId: string): boolean {
    return true;
  }
}
```

### IndexedDB Operations

```typescript
// lib/db.ts
import { openDB } from 'idb';

export async function getDB() {
  return openDB('prompt-forge-db', 1, {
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

### Component Tests

Test UI components with React Testing Library:

```typescript
// tests/components/PromptCard.test.tsx
import { render, screen } from '@testing-library/react';
import { PromptCard } from '@/components/results/PromptCard';

it('renders prompt card with version number', () => {
  render(
    <PromptCard
      version={mockVersion}
      index={0}
      copied={false}
      onCopy={() => {}}
    />
  );
  
  expect(screen.getByText('V1')).toBeInTheDocument();
});
```

## Adding New Features

### 1. New Target Model

**Files to modify**:
- `types/index.ts`: Add to `TargetModelId` type
- `lib/constants.ts`: Add to `TARGET_MODELS` array
- `lib/system-prompt-builder.ts`: Add model guide in `MODEL_GUIDES`

### 2. New Optimizer Model

**Files to modify**:
- `types/index.ts`: Add to `OptimizerModelId` type
- `lib/constants.ts`: Add to `OPTIMIZER_MODELS` array
- `api/providers/opencode-go.ts`: Update endpoint routing if needed

### 3. New Prompt Engineering Technique

**Files to modify**:
- `types/index.ts`: Add to `TechniqueId` type
- `lib/constants.ts`: Add to `TECHNIQUES` array
- `lib/system-prompt-builder.ts`: Update technique guide in system prompt
- `lib/constants.ts`: Update `TECHNIQUE_ASSIGNMENTS` if needed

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

**Component not re-rendering**:
- Check if state is being updated immutably
- Verify Zustand store updates are triggering re-renders
- Use React DevTools to inspect component tree

**API calls failing silently**:
- Check browser console for network errors
- Verify API key in `.env` file
- Inspect TanStack Query cache in React DevTools

**IndexedDB errors**:
- Open DevTools → Application → IndexedDB to inspect data
- Check for quota exceeded errors
- Clear database and retry

### Logging

Use console logging sparingly:

```typescript
// Development only
if (import.meta.env.DEV) {
  console.log('Debug info:', data);
}
```

## Performance Optimization

### When to Optimize

- Component re-renders > 50 times per interaction
- List rendering > 100 items
- Large IndexedDB queries blocking UI

### Techniques

1. **Memoization**: `useMemo`, `useCallback` for expensive computations
2. **Virtualization**: For long lists (future: `react-window`)
3. **Code splitting**: For large routes (future: `React.lazy`)
4. **Debouncing**: For input handlers (future: `lodash.debounce`)

## Deployment

### Environment Variables

Required for production build:

```env
VITE_OPENCODE_GO_API_KEY=production_key
```

**Security note**: For public deployments, use a backend proxy instead of embedding API keys in client code.

### Build Output

```bash
npm run build
# Output: dist/
```

Deploy `dist/` contents to static hosting (Vercel, Netlify, Cloudflare Pages).

### Post-Deployment Checklist

- [ ] API key configured
- [ ] Error tracking enabled (future: Sentry)
- [ ] Analytics configured (future: Plausible)
- [ ] CSP headers set
- [ ] HTTPS enforced

## Support

For issues or questions:
1. Check existing GitHub issues
2. Review DESIGN.md for architecture details
3. Inspect browser console for errors
4. Test with different models/endpoints
