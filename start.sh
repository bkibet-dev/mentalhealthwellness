#!/usr/bin/env bash
# -------------------------------------------------------
# Amani — local dev startup (Linux / macOS / WSL)
# Usage:  bash start.sh
# -------------------------------------------------------
set -e

# 1. Check pnpm
if ! command -v pnpm &>/dev/null; then
  echo "pnpm not found. Installing via corepack..."
  corepack enable && corepack prepare pnpm@latest --activate
fi

# 2. Create .env for API server if missing
ENV_FILE="artifacts/api-server/.env"
if [ ! -f "$ENV_FILE" ]; then
  if [ -z "$ANTHROPIC_API_KEY" ]; then
    echo ""
    echo "Enter your Anthropic API key (starts with sk-ant-):"
    read -r ANTHROPIC_API_KEY
  fi
  echo "ANTHROPIC_API_KEY=$ANTHROPIC_API_KEY" > "$ENV_FILE"
  echo "PORT=8080" >> "$ENV_FILE"
  echo "Created $ENV_FILE"
fi

# 3. Install dependencies
pnpm install

# 4. Start both servers in parallel
echo ""
echo "Starting API server on :8080 and frontend on :5173 ..."
echo "Frontend → http://localhost:5173"
echo ""

pnpm --filter @workspace/api-server run dev &
API_PID=$!

pnpm --filter @workspace/amani run dev &
FRONTEND_PID=$!

# Graceful shutdown on Ctrl+C
trap 'kill $API_PID $FRONTEND_PID 2>/dev/null; echo "Stopped."' INT TERM
wait $API_PID $FRONTEND_PID
