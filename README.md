# Refract v2

AI prompt optimizer for multiple LLM architectures. Generate 3 optimized versions of any prompt, tailored to specific model strengths.

![Refract](./public/og-image.svg)

## Features

- **Dual Model Selection**: Choose which LLM you're optimizing for (Claude, Qwen, ChatGPT, etc.) and which OpenCode Go model generates the improvements
- **3 Optimized Versions**: Each uses different prompt engineering techniques (role assignment, chain-of-thought, formatting, constraints)
- **Flexible API Key Management**: Use server-side `.env` key OR bring your own key for session-only use (never persisted)
- **Server-Side API**: Express backend proxy with AI SDK packages for secure, CORS-free API calls
- **Dark/Light Mode**: Simple toggle between dark and light themes
- **History Persistence**: IndexedDB storage with configurable limits
- **Export/Import**: Download history as JSON, restore previous sessions
- **Keyboard Shortcuts**: `Cmd/Ctrl+Enter` to generate, `Esc` to cancel

## Architecture

```
┌─────────────────┐     ┌─────────────────┐     ┌─────────────────────┐
│   React Client  │────▶│ Express Server  │────▶│  OpenCode Go API    │
│   (Port 3000)   │     │   (Port 3001)   │     │  (opencode.ai)      │
└─────────────────┘     └─────────────────┘     └─────────────────────┘
        │                       │
        │  /api/generate        │  /v1/chat/completions
        │  (proxied in dev)     │  (AI SDK packages)
        │                       │
        └───────────────────────┘
          In production: Express serves
          static React files + API
```

## Tech Stack

### Client
- **Framework**: React 18 + TypeScript
- **Build**: Vite
- **Styling**: Tailwind CSS + CSS Variables
- **State**: Zustand
- **Data Fetching**: TanStack Query v5

### Server
- **Runtime**: Node.js with Express
- **AI Integration**: Vercel AI SDK (`ai`, `@ai-sdk/openai-compatible`, `@ai-sdk/anthropic`)
- **CORS**: Enabled for development

### Database
- **Storage**: IndexedDB (via `idb`)

## Prerequisites

- Node.js 18+ 
- npm or yarn
- OpenCode Go API key ([get one here](https://opencode.ai/auth))

## Setup

### 1. Clone and Install

```bash
cd refract
npm install
```

### 2. Configure API Key (Optional for Self-Hosting)

For self-hosted instances, create a `.env` file in the project root:

```bash
cp .env.example .env
```

Edit `.env` and add your OpenCode Go API key:

```env
# Server
OPENCODE_GO_API_KEY=your_api_key_here
PORT=3001

# Client (development only)
VITE_API_BASE_URL=http://localhost:3001
```

**Note**: If no server-side API key is configured, users will be prompted to enter their own API key in the browser. The key is stored in memory only (never persisted) and is forgotten when the browser tab is closed.

### 3. Start Development Server

```bash
npm run dev
```

This starts **both** the Express server (port 3001) and Vite dev server (port 3000) concurrently.

The app will open at `http://localhost:3000`

### 4. Build for Production

```bash
npm run build
```

This builds:
- Client: `dist/` (static React files)
- Server: `server/dist/` (compiled Express app)

### 5. Run Production Server

```bash
npm start
```

In production mode, Express serves both the API and static React files from a single server.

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
refract/
├── src/                    # Client React app
│   ├── api/                # API client (removed, now uses /api directly)
│   ├── components/         # React components
│   ├── hooks/              # Custom React hooks
│   ├── lib/                # Utilities, constants, DB, theme
│   ├── stores/             # Zustand state
│   ├── types/              # TypeScript types
│   └── main.tsx            # Entry point
├── server/                 # Express backend
│   ├── src/
│   │   ├── routes/         # API route handlers
│   │   ├── lib/            # Server utilities
│   │   └── index.ts        # Express entry point
│   └── tsconfig.json
├── shared/                 # Shared types between client & server
│   └── types.ts
├── public/                 # Static assets
├── tests/                  # Test files
├── DESIGN.md               # Design system documentation
├── AGENTS.md               # Agent development guide
├── README.md               # This file
└── package.json
```

## Configuration

### Environment Variables

| Variable | Description | Default |
|----------|-------------|---------|
| `OPENCODE_GO_API_KEY` | OpenCode Go API key (required) | - |
| `PORT` | Server port | `3001` |
| `VITE_API_BASE_URL` | Client API base URL (dev only) | `http://localhost:3001` |

### History Limit

Default: 20 entries

To change, modify the `historyLimit` in settings (via UI or directly in IndexedDB).

### Theme

- **Dark** (default): Cyber-minimalist dark theme
- **Light**: High-contrast light theme

Toggle via sun/moon icon in header.

## Development

### Run Client Only

```bash
npm run dev:client
```

### Run Server Only

```bash
npm run dev:server
```

### Run Tests

```bash
npm test
```

### Run Linter

```bash
npm run lint
```

## Deployment

### Option A: Single Server (Recommended)

Deploy the entire project to a Node.js hosting provider:

1. **Render / Railway / VPS**:
   ```bash
   npm run build
   npm start
   ```
2. Set `OPENCODE_GO_API_KEY` environment variable
3. The server serves both API and static files

### Option B: Separate Deployments

1. **Client**: Deploy `dist/` to Vercel, Netlify, or S3
2. **Server**: Deploy `server/dist/` to Render, Railway, or VPS
3. Update `VITE_API_BASE_URL` to point to production server URL
4. Enable CORS on server for client domain

## API Key Management

### Self-Hosted Mode (Server-Side Key)

1. Set `OPENCODE_GO_API_KEY` in `.env` file
2. Restart server
3. Users see green checkmark (✓) in header — no manual key entry needed
4. All requests use the server key automatically

### Personal Mode (Bring Your Own Key)

If no server key is configured:

1. API key modal appears on first visit
2. Enter your OpenCode Go API key
3. Key stored in memory only (never persisted to disk)
4. Header shows green checkmark (✓) while key is active
5. Click the checkmark to view/clear your key anytime
6. Key is forgotten when you close the browser tab

### Clearing Your Session Key

- Click the green checkmark (✓) in the header
- Click the trash icon in the modal
- Or simply close the browser tab

### Server won't start

**Check**:
- Port 3001 is not in use
- `.env` file exists with valid API key
- All dependencies installed: `npm install`

### Client can't connect to server

**Development**:
- Ensure `npm run dev` is running (both processes)
- Check Vite proxy in `vite.config.ts`

**Production**:
- Verify `NODE_ENV=production`
- Check Express serves `dist/` correctly

### Rate Limit Errors

OpenCode Go has usage limits:
- $12 per 5 hours
- $30 per week
- $60 per month

**Fix**: Wait for limit to reset or upgrade your plan.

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
- Vercel AI SDK for seamless LLM integration
- Radix UI for accessible primitives
- TanStack for React Query
