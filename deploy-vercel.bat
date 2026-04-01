@echo off
setlocal

cd /d "%~dp0"

echo ========================================
echo CET-6 Word Flow Vercel Deploy Helper
echo ========================================
echo.
echo 1. Login to Vercel
echo 2. Link this project
echo 3. Deploy to preview
echo.

call npm.cmd run vercel:login
if errorlevel 1 (
  echo.
  echo Vercel login was not completed.
  pause
  exit /b 1
)

call npm.cmd run vercel:link
if errorlevel 1 (
  echo.
  echo Project link was not completed.
  pause
  exit /b 1
)

call npm.cmd run vercel:deploy
pause
