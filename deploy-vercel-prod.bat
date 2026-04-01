@echo off
setlocal

cd /d "%~dp0"

echo ========================================
echo CET-6 Word Flow Vercel Production Deploy
echo ========================================
echo.
echo Make sure Vercel env vars are already configured:
echo PRISMA_TARGET
echo DATABASE_URL
echo DIRECT_URL
echo AUTH_SECRET
echo.

call npm.cmd run vercel:prod
pause
