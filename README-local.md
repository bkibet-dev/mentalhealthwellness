# Running Amani Locally

## Prerequisites

| Tool | Install |
|------|---------|
| Node.js 18+ | https://nodejs.org |
| pnpm | `npm install -g pnpm` |
| Anthropic API key | https://console.anthropic.com |

---

## Quick start

### Linux / macOS / WSL (bash)
```bash
bash start.sh
```
The script installs dependencies, asks for your API key on first run, then starts both servers.

### Windows (Command Prompt)
```bat
start.bat
```
Opens two terminal windows — one for the API, one for the frontend.

### Manual (any platform)
```bash
# 1. Install dependencies
pnpm install

# 2. Create the API env file
echo "ANTHROPIC_API_KEY=sk-ant-YOUR_KEY" > artifacts/api-server/.env
echo "PORT=8080"                         >> artifacts/api-server/.env

# 3. Terminal 1 — API server (http://localhost:8080)
pnpm --filter @workspace/api-server run dev

# 4. Terminal 2 — Frontend (http://localhost:5173)
pnpm --filter @workspace/amani run dev
```

Open **http://localhost:5173** in your browser.

---

## Project layout

```
amani-project/
├── artifacts/
│   ├── amani/          ← React / Vite frontend
│   │   └── src/
│   │       ├── components/   Chat, CrisisCard, Hero, …
│   │       ├── data/         crisis-contacts.ts, rights.ts
│   │       └── index.css     Design tokens + all styles
│   └── api-server/     ← Express backend
│       └── src/
│           └── routes/
│               └── amani.ts  Claude SSE endpoint
├── start.sh            One-command startup (bash)
├── start.bat           One-command startup (Windows)
└── README-local.md     This file
```

## Environment variables

| Variable | Where | Description |
|----------|-------|-------------|
| `ANTHROPIC_API_KEY` | `artifacts/api-server/.env` | Your Anthropic key |
| `PORT` | `artifacts/api-server/.env` | API port (default 8080) |

---

## Common errors

| Error | Fix |
|-------|-----|
| `sh is not recognized` | Use `pnpm install` not `npm install` |
| `npm error Missing script: dev` | Run from the right folder, or use the startup scripts above |
| `Cannot find module '@anthropic-ai/sdk'` | Run `pnpm install` first |
| Chat shows "unreachable" | Check `ANTHROPIC_API_KEY` is set in `artifacts/api-server/.env` |
