@echo off
echo Starting ATS CV Converter...
cd /d "%~dp0"

echo Opening browser at http://localhost:3000 ...
start http://localhost:3000

echo Starting server...
call npm run dev

pause
