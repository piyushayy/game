@echo off
setlocal
cd /d "%~dp0"
title Startup Tycoon - Play locally
where node >nul 2>&1
if errorlevel 1 (
  echo Node.js is required. Install the current LTS from https://nodejs.org/ and try again.
  pause
  exit /b 1
)
where npm >nul 2>&1
if errorlevel 1 (
  echo npm is required. Reinstall Node.js LTS with npm enabled.
  pause
  exit /b 1
)
if not exist "node_modules\.bin\vite.cmd" (
  echo Installing game dependencies. This may take a few minutes and requires internet access.
  call npm ci
  if errorlevel 1 (
    echo Dependency installation failed. Check your internet connection and try again.
    pause
    exit /b 1
  )
)
echo Starting Startup Tycoon. Your browser will open automatically.
echo Keep this window open while playing. Press Ctrl+C here to stop the local server.
call npm run dev -- --open
if errorlevel 1 pause
endlocal
