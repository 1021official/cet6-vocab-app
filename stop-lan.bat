@echo off
setlocal

echo Stopping CET-6 Word Flow listeners on ports 3000 and 3001...
powershell -NoProfile -Command "$ports = 3000,3001; foreach ($port in $ports) { try { Get-NetTCPConnection -LocalPort $port -State Listen -ErrorAction Stop | ForEach-Object { Stop-Process -Id $_.OwningProcess -Force -ErrorAction SilentlyContinue } } catch {} }"
echo Done.
pause
