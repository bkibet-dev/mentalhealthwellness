@echo off
REM -------------------------------------------------------
REM Amani - local dev startup (Windows)
REM Usage:  start.bat
REM -------------------------------------------------------
setlocal enabledelayedexpansion

cd /d "%~dp0"

where pnpm >nul 2>&1
if errorlevel 1 (
  echo pnpm not found. Run: npm install -g pnpm
  pause
  exit /b 1
)

set "ENV_FILE=artifacts\api-server\.env"

if not exist "%ENV_FILE%" (
  REM Delayed expansion is required here: without it the block is parsed
  REM before "set /p" runs and the key is written out empty.
  set "AMANI_KEY="
  set /p "AMANI_KEY=Enter your Anthropic API key (sk-ant-...): "
  > "%ENV_FILE%" echo PORT=8080
  if not "!AMANI_KEY!"=="" (
    >> "%ENV_FILE%" echo ANTHROPIC_API_KEY=!AMANI_KEY!
    echo Created %ENV_FILE%
  ) else (
    echo No key entered. The site will load, but the chat will report that
    echo Amani is not configured until you add ANTHROPIC_API_KEY to %ENV_FILE%.
  )
)

echo Installing dependencies...
call pnpm install
if errorlevel 1 (
  echo Install failed.
  pause
  exit /b 1
)

echo.
echo Starting API server on :8080 ...
start "Amani API" cmd /k "pnpm --filter @workspace/api-server run dev"

REM The API bundles itself before listening, so give it a head start before the
REM frontend proxy begins forwarding requests to it.
echo Waiting for the API to build...
timeout /t 8 /nobreak >nul

echo Starting frontend on :5173 ...
start "Amani Frontend" cmd /k "pnpm --filter @workspace/amani run dev"

echo.
echo Both servers starting. Open http://localhost:5173 in your browser.
echo Health check: http://localhost:8080/api/healthz
pause
