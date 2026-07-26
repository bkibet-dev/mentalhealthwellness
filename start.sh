#!/usr/bin/env bash
# -------------------------------------------------------
# Amani — local dev startup (Linux / macOS / WSL)
# Usage:  bash start.sh
# -------------------------------------------------------
set -euo pipefail

cd "$(dirname "$0")"

# 1. Check pnpm
if ! command -v pnpm &>/dev/null; then
  echo "pnpm not found. Installing via corepack..."
  corepack enable && corepack prepare pnpm@latest --activate
fi

# 2. Create .env for the API server if missing
ENV_FILE="artifacts/api-server/.env"
if [ ! -f "$ENV_FILE" ]; then
  KEY="${ANTHROPIC_API_KEY:-}"
  if [ -z "$KEY" ]; then
    echo ""
    echo "Enter your Anthropic API key (starts with sk-ant-), or press Enter to skip:"
    read -r KEY
  fi

  echo "PORT=8080" > "$ENV_FILE"
  if [ -n "$KEY" ]; then
    echo "ANTHROPIC_API_KEY=$KEY" >> "$ENV_FILE"
    echo "Created $ENV_FILE"
  else
    echo "No key entered. The site will load, but the chat will report that Amani"
    echo "is not configured until you add ANTHROPIC_API_KEY to $ENV_FILE."
  fi
fi

# 3. Install dependencies
pnpm install

# 4. Start both servers
echo ""
echo "Starting API server on :8080 and frontend on :5173 ..."
echo "Frontend → http://localhost:5173"
echo ""

pnpm --filter @workspace/api-server run dev &
API_PID=$!

# The API bundles itself before listening; give it a head start so the
# frontend's /api proxy has something to talk to.
sleep 8

pnpm --filter @workspace/amani run dev &
FRONTEND_PID=$!

# Graceful shutdown on Ctrl+C
cleanup() {
  kill "$API_PID" "$FRONTEND_PID" 2>/dev/null || true
  echo "Stopped."
}
trap cleanup INT TERM

wait "$API_PID" "$FRONTEND_PID"
