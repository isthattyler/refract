# PromptForge v2

AI prompt optimizer for multiple LLM architectures. Generate 3 optimized versions of any prompt, tailored to specific model strengths.

![PromptForge](./public/og-image.png)

## Features

- **Dual Model Selection**: Choose which LLM you're optimizing for (Claude, Qwen, ChatGPT, etc.) and which OpenCode Go model generates the improvements
- **3 Optimized Versions**: Each uses different prompt engineering techniques (role assignment, chain-of-thought, formatting, constraints)
- **Streaming Responses**: See results as they're generated (where supported)
- **Dark/Light Mode**: Auto-adjusting theme with system preference support
- **History Persistence**: IndexedDB storage with configurable limits
- **Export/Import**: Download history as JSON, restore previous sessions
- **Keyboard Shortcuts**: `Cmd/Ctrl+Enter` to generate, `Esc` to cancel

## Tech Stack

- **Framework**: React 18 + TypeScript
- **Build**: Vite
- **Styling**: Tailwind CSS + CSS Variables
- **State**: Zustand
- **Data Fetching**: TanStack Query v5
- **Database**: IndexedDB (via `idb`)
- **UI**: Radix UI primitives

## Prerequisites

- Node.js 18+ 
- npm or yarn
- OpenCode Go API key ([get one here](https://opencode.ai/auth))

## Setup

### 1. Clone and Install

```bash
cd prompt-forge
npm install
```

### 2. Configure API Key

Create a `.env` file in the project root:

```bash
cp .env.example .env
```

Edit `.env` and add your OpenCode Go API key:

```env
VITE_OPENCODE_GO_API_KEY=your_api_key_here
```

### 3. Start Development Server

```bash
npm run dev
```

The app will open at `http://localhost:3000`

### 4. Build for Production

```bash
npm run build
```

Output will be in the `dist/` directory.

## Usage

### Basic Flow

1. **Select Target Model**: Choose which LLM you'll use the prompt with (e.g., Claude, Qwen)
2. **Select Optimizer**: Choose which OpenCode Go model generates improvements (default: Qwen 3.5 Plus)
3. **Enter Prompt**: Type or paste your original prompt
4. **Generate**: Click the generate button or press `Cmd/Ctrl+Enter`
5. **Review**: Compare 3 optimized versions with explanations
6. **Copy**: Click copy on your favorite version
7. **Test**: Paste into your target LLM

### Techniques Used

| Technique | Description |
|-----------|-------------|
| 🎭 Role Assignment | Add expert persona or specific role |
| 🔗 Chain-of-Thought | Add step-by-step reasoning instructions |
| 📐 Output Formatting | Specify structure, length, presentation |
| 🎯 Constraint Setting | Add boundaries, quality criteria, success metrics |

### History Management

- **View History**: Click the history button in header
- **Restore**: Click restore icon to reload a previous prompt
- **Delete**: Click trash icon to remove an entry
- **Export**: Click "export" to download all history as JSON
- **Clear All**: Remove all history entries

### Keyboard Shortcuts

| Shortcut | Action |
|----------|--------|
| `Cmd/Ctrl + Enter` | Generate optimized prompts |
| `Esc` | Cancel in-progress generation |

## Project Structure

```
prompt-forge/
├── src/
│   ├── api/              # API providers, parsers
│   ├── components/       # React components
│   ├── hooks/            # Custom React hooks
│   ├── lib/              # Utilities, constants, DB
│   ├── stores/           # Zustand state
│   ├── types/            # TypeScript types
│   └── main.tsx          # Entry point
├── public/               # Static assets
├── tests/                # Test files
├── DESIGN.md             # Design system documentation
├── AGENTS.md             # Agent development guide
└── package.json
```

## Configuration

### History Limit

Default: 20 entries

To change, modify the `historyLimit` in settings (via UI or directly in IndexedDB).

### Theme

- **System** (default): Follows OS preference
- **Dark**: Always dark mode
- **Light**: Always light mode

Toggle via sun/moon icon in header.

## Troubleshooting

### "API Key Required" Modal

**Cause**: Missing or invalid `.env` file

**Fix**: 
1. Create `.env` in project root
2. Add `VITE_OPENCODE_GO_API_KEY=your_key`
3. Restart dev server

### Rate Limit Errors

OpenCode Go has usage limits:
- $12 per 5 hours
- $30 per week
- $60 per month

**Fix**: Wait for limit to reset or upgrade your plan.

### Streaming Not Working

Some models (MiniMax) fall back to full-response loading due to endpoint differences.

**Fix**: None needed—automatic fallback is built-in.

### History Not Saving

**Cause**: IndexedDB quota exceeded

**Fix**: 
1. Open history panel
2. Click "clear all" or delete old entries
3. Refresh page

## API Reference

### OpenCode Go Models

| Model | Endpoint | Best For |
|-------|----------|----------|
| Qwen 3.5 Plus | OpenAI | Fast, efficient (default) |
| Qwen 3.6 Plus | OpenAI | Latest Qwen, enhanced reasoning |
| GLM 5.1 | OpenAI | Strong reasoning, high quality |
| Kimi K2.6 | OpenAI | Long context, detailed outputs |
| MiMo V2 Pro | OpenAI | Multimodal, grounded responses |
| MiniMax M2.7 | Anthropic | Coder specialist, technical tasks |

### Target Models

| Model | Strengths |
|-------|-----------|
| Qwen | Structured XML, step-by-step breakdowns |
| Claude | Nuanced, open-ended, ethical considerations |
| ChatGPT | Clear instructions, numbered steps, personas |
| Kimi | Long context, document structure |
| GLM | Concise, few-shot examples |
| Gemini | Multimodal, factual, grounded |
| Gemma | Lightweight, focused prompts |
| DeepSeek | Coding, math, analytical tasks |
| Generic | Universal best practices |

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Run tests: `npm test`
5. Submit a pull request

See [AGENTS.md](./AGENTS.md) for development conventions.

## License

MIT License - see LICENSE file for details.

## Acknowledgments

- Original design inspired by prompt-optimizer.jsx
- OpenCode Go for API infrastructure
- Radix UI for accessible primitives
- TanStack for React Query
