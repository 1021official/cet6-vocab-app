@echo off
setlocal

cd /d "%~dp0"

echo ========================================
echo CET-6 Word Flow LAN Launcher
echo ========================================
echo.

where npm.cmd >nul 2>nul
if errorlevel 1 (
  echo Node.js / npm was not found. Please install Node.js first.
  pause
  exit /b 1
)

echo [1/3] Building production bundle...
call npm.cmd run build
if errorlevel 1 (
  echo.
  echo Build failed. Server was not started.
  pause
  exit /b 1
)

echo.
echo [2/3] Available LAN addresses:
powershell -NoProfile -Command "Get-NetIPAddress -AddressFamily IPv4 | Where-Object { $_.IPAddress -notlike '127.*' -and $_.PrefixOrigin -ne 'WellKnown' } | Select-Object -ExpandProperty IPAddress"

echo.
echo [3/3] Preparing LAN server...

set "PORT=3000"
set "START_SCRIPT=start:lan"

powershell -NoProfile -Command "try { $conn = Get-NetTCPConnection -LocalPort 3000 -State Listen -ErrorAction Stop; if ($conn) { exit 10 } else { exit 0 } } catch { exit 0 }"
if errorlevel 10 (
  powershell -NoProfile -Command "try { $r = Invoke-WebRequest -UseBasicParsing -Uri 'http://127.0.0.1:3000' -TimeoutSec 3; if ($r.StatusCode -ge 200 -and $r.StatusCode -lt 500) { exit 20 } else { exit 0 } } catch { exit 0 }"
  if errorlevel 20 (
    echo Port 3000 is already serving the site.
    echo Open from another device on the same LAN:
    powershell -NoProfile -Command "Get-NetIPAddress -AddressFamily IPv4 | Where-Object { $_.IPAddress -notlike '127.*' -and $_.PrefixOrigin -ne 'WellKnown' } | ForEach-Object { Write-Host ('http://' + $_.IPAddress + ':3000') }"
    echo.
    echo No new server was started because one is already running.
    pause
    exit /b 0
  )

  echo Port 3000 is busy but not responding.
  echo Trying to clear the stale process on port 3000...
  powershell -NoProfile -Command "try { $conn = Get-NetTCPConnection -LocalPort 3000 -State Listen -ErrorAction Stop | Select-Object -First 1; if ($conn) { Stop-Process -Id $conn.OwningProcess -Force; Start-Sleep -Seconds 1; exit 0 } else { exit 1 } } catch { exit 1 }"
  powershell -NoProfile -Command "try { $conn = Get-NetTCPConnection -LocalPort 3000 -State Listen -ErrorAction Stop; if ($conn) { exit 30 } else { exit 0 } } catch { exit 0 }"
  if errorlevel 30 (
    echo Port 3000 is still busy. Falling back to port 3001...
    set "PORT=3001"
    set "START_SCRIPT=start:lan:3001"
  ) else (
    echo Port 3000 has been cleared.
  )
)

echo Starting LAN server on port %PORT%...
echo Open from another device on the same LAN:
powershell -NoProfile -Command "Get-NetIPAddress -AddressFamily IPv4 | Where-Object { $_.IPAddress -notlike '127.*' -and $_.PrefixOrigin -ne 'WellKnown' } | ForEach-Object { Write-Host ('http://' + $_.IPAddress + ':%PORT%') }"
echo.
echo Keep this window open while others are using the website.
echo Close this window to stop the server.
echo.

if /I "%CET6_SKIP_SERVER%"=="1" (
  echo CET6_SKIP_SERVER=1 detected. Exiting before server start.
  exit /b 0
)

call npm.cmd run %START_SCRIPT%
