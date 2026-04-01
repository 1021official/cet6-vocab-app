@echo off
setlocal

echo Adding a Windows Firewall rule for TCP port 3000...
netsh advfirewall firewall add rule name="CET6 Vocab 3000" dir=in action=allow protocol=TCP localport=3000
echo.
echo If you see "Ok.", the rule was added successfully.
echo If needed, run this file as Administrator.
pause
