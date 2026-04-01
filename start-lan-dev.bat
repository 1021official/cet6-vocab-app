@echo off
setlocal

cd /d "%~dp0"

echo ========================================
echo CET-6 Word Flow LAN Launcher (Dev)
echo ========================================
echo.

where npm.cmd >nul 2>nul
if errorlevel 1 (
  echo Node.js / npm was not found. Please install Node.js first.
  pause
  exit /b 1
)

set "PORT=3000"
set "START_SCRIPT=dev:lan"

powershell -NoProfile -Command "try { $conn = Get-NetTCPConnection -LocalPort 3000 -State Listen -ErrorAction Stop; if ($conn) { exit 10 } else { exit 0 } } catch { exit 0 }"
if errorlevel 10 (
  echo Port 3000 is busy. Dev launcher will use port 3001 instead.
  set "PORT=3001"
  set "START_SCRIPT=dev:lan:3001"
)

echo Available LAN addresses:
powershell -NoProfile -Command "Get-NetIPAddress -AddressFamily IPv4 | Where-Object { $_.IPAddress -notlike '127.*' -and $_.PrefixOrigin -ne 'WellKnown' } | ForEach-Object { Write-Host ('http://' + $_.IPAddress + ':%PORT%') }"
echo.
echo Dev mode is best for local debugging.
echo For regular use, start start-lan.bat instead.
echo.

if /I "%CET6_SKIP_SERVER%"=="1" (
  echo CET6_SKIP_SERVER=1 detected. Exiting before server start.
  exit /b 0
)

call npm.cmd run %START_SCRIPT%
