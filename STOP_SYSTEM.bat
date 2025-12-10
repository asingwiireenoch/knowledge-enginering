@echo off
echo Stopping all system processes...
taskkill /F /IM python.exe /T 2>nul
taskkill /F /IM node.exe /T 2>nul
echo All processes stopped.
timeout /t 2 /nobreak >nul
















