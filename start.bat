@echo off
REM -------------------------------------------------------
REM Amani — local dev startup (Windows Command Prompt)
REM Usage:  start.bat
REM -------------------------------------------------------

where pnpm >nul 2>&1
if %errorlevel% neq 0 (
  echo pnpm not found. Run: npm install -g pnpm
  pause
  exit /b 1
)

if not exist "artifacts\api-server\.env" (
  set /p ANTHROPIC_API_KEY="Enter your Anthropic API key (sk-ant-...): "
  echo ANTHROPIC_API_KEY=%ANTHROPIC_API_KEY%> artifacts\api-server\.env
  echo PORT=8080>> artifacts\api-server\.env
  echo Created artifacts\api-server\.env
)

echo Installing dependencies...
pnpm install

echo.
echo Starting API server on :8080 ...
start "Amani API" cmd /k "pnpm --filter @workspace/api-server run dev"

echo Starting frontend on :5173 ...
start "Amani Frontend" cmd /k "pnpm --filter @workspace/amani run dev"

echo.
echo Both servers starting. Open http://localhost:5173 in your browser.
pause
