# PromptForge Design System & Architecture

## Overview

PromptForge is a web-based AI prompt optimization tool that generates 3 improved versions of any input prompt, tailored to specific LLM architectures.

### Architecture

```
┌─────────────────┐     ┌─────────────────┐     ┌─────────────────────┐
│   React Client  │────▶│ Express Server  │────▶│  OpenCode Go API    │
│   (Port 3000)   │     │   (Port 3001)   │     │  (opencode.ai)      │
└─────────────────┘     └─────────────────┘     └─────────────────────┘
```

- **Client**: React 18 + TypeScript + Vite
- **Server**: Express + Vercel AI SDK
- **Communication**: REST API (`/api/generate`)
- **Production**: Express serves static React files + API from single origin

---

## Design Philosophy

**Cyber-minimalist aesthetic** with:
- Dark-first design with light mode support
- Model-specific color coding for visual distinction
- Monospace fonts for data/code, display fonts for headings
- Subtle animations for polish without distraction
- Accessible contrast ratios in both themes

---

## Color System

### Theme Variables

```css
/* Dark Mode (default) */
--bg-primary: #07070f
--bg-card: #0e0e18
--bg-secondary: #1a1a28
--text-primary: #e0e0f0
--text-secondary: #9090b0
--text-muted: #555770
--border-subtle: #ffffff0f
--border-strong: #ffffff1a

/* Light Mode */
--bg-primary: #f8f9fa
--bg-card: #ffffff
--bg-secondary: #f0f1f5
--text-primary: #1a1a2e
--text-secondary: #555770
--text-muted: #8888a0
--border-subtle: #0000000f
--border-strong: #0000001a
```

### Model Brand Colors

| Model | Color | Usage |
|-------|-------|-------|
| Qwen | `#00d4aa` | Target model card borders, accents |
| Claude | `#cc785c` | Target model card borders, accents |
| ChatGPT | `#74aa9c` | Target model card borders, accents |
| Kimi | `#7c6fff` | Target model card borders, accents |
| GLM | `#f5a623` | Target model card borders, accents |
| Gemini | `#4285f4` | Target model card borders, accents |
| Gemma | `#34a853` | Target model card borders, accents |
| DeepSeek | `#e8445a` | Target model card borders, accents |
| Generic | `#a0a0c0` | Target model card borders, accents |

**Auto-adjustment**: In light mode, colors are automatically darkened by 15% lightness (HSL) to maintain contrast.

---

## Typography

### Font Stack

```css
font-family: 'Syne', sans-serif;        /* Headings, UI text */
font-family: 'JetBrains Mono', monospace;  /* Code, data, labels */
```

### Type Scale

| Element | Size | Weight | Family |
|---------|------|--------|--------|
| H1 (Logo) | 26px | 800 | Syne |
| H2 (Section) | 14px | 700 | Syne |
| Body | 13px | 400 | Syne |
| Code/Data | 12-13px | 400-600 | JetBrains Mono |
| Labels | 10-11px | 600 | JetBrains Mono |
| Captions | 10px | 400 | JetBrains Mono |

---

## Spacing & Layout

### 4px Grid System

All spacing uses multiples of 4px:
- `4px` (0.25rem) - micro spacing
- `8px` (0.5rem) - tight spacing
- `12px` (0.75rem) - base spacing
- `16px` (1rem) - comfortable spacing
- `24px` (1.5rem) - section spacing
- `32px` (2rem) - large gaps

### Responsive Breakpoints

| Breakpoint | Width | Layout |
|------------|-------|--------|
| Mobile | < 640px | Single column, stacked cards |
| Tablet | 640-1024px | 2-column compare view |
| Desktop | > 1024px | 3-column compare view |

---

## Animation Specifications

### Fade Up (Content Entry)

```css
@keyframes fadeUp {
  from { opacity: 0; transform: translateY(16px); }
  to { opacity: 1; transform: translateY(0); }
}
```
- Duration: `0.4s`
- Easing: `ease`
- Stagger: `0.1s` per card (versions 1, 2, 3)

### Pulse Dot (Loading)

```css
@keyframes pulseDot {
  0%, 100% { opacity: 0.4; transform: scale(0.8); }
  50% { opacity: 1; transform: scale(1); }
}
```
- Duration: `1.2s`
- Easing: `ease-in-out`
- Delay: `0.2s` per dot (3 dots total)

### Hover Transitions

- Transform: `translateY(-1px)` on cards/buttons
- Duration: `0.2s`
- Border color transitions: `0.2s`

---

## Component API

### TargetModelSelector

**Purpose**: Select which LLM the optimized prompt is designed for.

**Props**: None (uses Zustand store)

**State**: `selectedTargetModel` (9 options)

**Visual**: 9 cards in flex-wrap grid, each with icon, label, description

---

### OptimizerModelSelector

**Purpose**: Select which OpenCode Go model generates the optimizations.

**Props**: None (uses Zustand store)

**State**: `selectedOptimizerModel` (6 options), usage counter, rate limit status

**Visual**: Dropdown + description + usage indicator

---

### PromptTextarea

**Purpose**: Input area for original prompt.

**Props**:
- `value: string`
- `onChange: (value: string) => void`
- `targetModel: TargetModelId`
- `disabled?: boolean`
- `onSubmit: () => void`

**Features**:
- Character counter with limit (4000)
- Focus border color matches selected model
- `Cmd/Ctrl+Enter` to submit

---

### PromptCard

**Purpose**: Display one optimized version.

**Props**:
- `version: OptimizedVersion`
- `index: number`
- `copied: boolean`
- `onCopy: (text: string) => void`

**Structure**:
- Header: Version badge, title, copy button, technique tags
- Content: Prompt text (scrollable), explanation, improvements list
- Accent color cycles: `#cc785c`, `#74aa9c`, `#7c6fff`

---

### ResultsGrid

**Purpose**: Display all 3 optimized versions.

**Props**:
- `versions: OptimizedVersion[]`
- `copiedIndex: number | null`
- `onCopy: (text: string, index: number) => void`
- `viewMode: 'compare' | 'stacked'`

**Layout**: CSS Grid, 3 columns (compare) or 1 column (stacked)

---

### HistoryPanel

**Purpose**: Show, restore, delete, export prompt history.

**Props**:
- `history: HistoryEntry[]`
- `loading: boolean`
- `onRestore: (item: HistoryEntry) => void`
- `onDelete: (id: number) => void`
- `onClearAll: () => void`
- `onExport: () => void`

**Features**: IndexedDB persistence, configurable limit, JSON export

---

## State Management

### Zustand Store Structure

```typescript
interface AppState {
  // Selection
  selectedTargetModel: TargetModelId;
  selectedOptimizerModel: OptimizerModelId;
  
  // Results
  originalPrompt: string | null;
  results: OptimizedVersion[] | null;
  isGenerating: boolean;
  
  // Usage
  usage: {
    requestCount: number;
    rateLimitStatus: 'healthy' | 'approaching' | 'limited';
    retryAfter?: number;
  };
  
  // UI
  activeTab: 'compare' | 'stacked';
  copiedIndex: number | null;
  showHistory: boolean;
  
  // Settings
  theme: 'dark' | 'light' | 'system';
  historyLimit: number;
}
```

**Persistence**: Settings (model selections, theme, history limit) persist to `localStorage`.

---

## Data Flow

### Prompt Generation Flow

```
User clicks Generate
       ↓
Validate prompt (not empty, under limit)
       ↓
usePromptGeneration hook
       ↓
POST /api/generate (Express server)
       ↓
AI SDK (generateText with OpenCode Go)
       ↓
JSON Extractor (clean markdown)
       ↓
Server returns JSON response
       ↓
Zustand store update (setResults)
       ↓
React re-renders ResultsGrid
       ↓
History saved to IndexedDB
```

---

## Server API Contract

### Express Routes

```typescript
POST /api/generate
Request: { originalPrompt: string; targetModel: TargetModelId; optimizerModel: OptimizerModelId }
Response: { versions: OptimizedVersion[] }

GET /api/health
Response: { status: 'ok'; timestamp: string }
```

### AI SDK Integration

```typescript
// server/src/routes/generate.ts
import { generateText } from 'ai';
import { createOpenAICompatible } from '@ai-sdk/openai-compatible';
import { createAnthropic } from '@ai-sdk/anthropic';

router.post('/generate', async (req, res) => {
  const { originalPrompt, targetModel, optimizerModel, apiKey } = req.body;
  
  // Priority: client-provided key > server env key
  const key = apiKey || process.env.OPENCODE_GO_API_KEY;
  
  if (!key) {
    return res.status(401).json({ error: 'API key required', type: 'missing_key' });
  }
  
  // Auto-route based on model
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
  
  res.json(JSON.parse(text));
});
```

### Client Communication

- **Development**: Vite proxy forwards `/api` → `localhost:3001`
- **Production**: Same-origin requests (Express serves both)
- **API Key Flow**:
  - Client sends `apiKey` in request body (from ephemeral Zustand state)
  - Server falls back to `process.env.OPENCODE_GO_API_KEY` if not provided
  - No key = 401 response with `type: 'missing_key'` → triggers modal
- **Error Handling**: Server returns structured errors, client classifies and displays

---

## IndexedDB Schema

### Database: `refract-db` (v1)

```typescript
interface RefractDB extends DBSchema {
  history: {
    key: number;  // autoIncrement
    value: HistoryEntry;
    indexes: { 'by-timestamp': number };
  };
  settings: {
    key: string;
    value: { key: string; value: unknown };
  };
}
```

### HistoryEntry Schema

```typescript
{
  id: number;
  originalPrompt: string;
  targetModel: TargetModelId;
  optimizerModel: OptimizerModelId;
  versions: OptimizedVersion[];
  timestamp: number;
}
```

### Operations

- `addToHistory(entry)`: Insert new entry
- `getHistory(limit?)`: Get sorted by timestamp desc
- `deleteHistoryItem(id)`: Remove single entry
- `clearHistory()`: Remove all
- `pruneHistory(limit)`: Keep only N most recent
- `exportHistory()`: Get all for JSON download
- `importHistory(entries)`: Bulk insert

---

## Error Handling Matrix

| Error Type | Detection | UX Response |
|------------|-----------|-------------|
| Missing API Key | Server returns 401 with `type: 'missing_key'` | ApiKeyModal (blocking) |
| 401 Unauthorized | Response status | ErrorBanner (red) |
| 429 Rate Limited | Response status + header | ErrorBanner (orange) + retry countdown |
| 5xx Server Error | Response status | ErrorBanner (red) + auto-retry (3x) |
| Network Error | Fetch exception | ErrorBanner (blue) |
| Parse Error | JSON.parse throws | ErrorBanner + raw response collapsible |
| Timeout | AI SDK timeout | ErrorBanner + retry option |

### API Key Modal States

| State | Trigger | UI |
|-------|---------|-----|
| No key (user) | `!apiKey && !hasServerKey` | Input field + setup instructions |
| User key active | `apiKey && !hasServerKey` | Masked key + show/hide toggle + clear button |
| Server key active | `hasServerKey` | Read-only info message (green) |

---

## Accessibility

- **Focus indicators**: 2px ring on all interactive elements
- **Color contrast**: WCAG AA compliant in both themes
- **Keyboard navigation**: Tab order, `Esc` to cancel, `Cmd+Enter` to submit
- **Screen readers**: ARIA labels on icon buttons, semantic HTML
- **Reduced motion**: Respect `prefers-reduced-motion` (future enhancement)

---

## Performance Optimizations

- **Code splitting**: None needed for current size
- **Image optimization**: SVG only (noise texture, grid)
- **Font loading**: Preconnect to Google Fonts
- **IndexedDB**: Lazy load history on panel open
- **Streaming**: Progressive render as JSON parses
- **AbortController**: Cancel in-flight requests on regenerate

---

## Future Enhancements

1. **Shareable links**: Encode prompt + settings in URL hash
2. **Bulk export**: Select multiple history items
3. **Prompt templates**: Save favorite optimized prompts
4. **A/B testing**: Track which versions perform best
5. **Custom techniques**: User-defined technique combinations
6. **Team workspace**: Shared history (requires backend)
