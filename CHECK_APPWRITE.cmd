@echo off
chcp 65001 >nul
setlocal
cd /d "%~dp0"
title Borhan_SK - Appwrite Read-Only Audit

echo.
echo ============================================================
echo   Borhan_SK - Appwrite / GitHub Pages Diagnostic
echo   READ ONLY: This script does not create, edit or delete data.
echo ============================================================
echo.

where node >nul 2>nul
if errorlevel 1 (
  echo [ERROR] Node.js was not found. Install Node.js 20 or newer first.
  echo https://nodejs.org/
  pause
  exit /b 1
)

if not exist ".env.audit" (
  if exist ".env.audit.example" (
    copy ".env.audit.example" ".env.audit" >nul
    echo A local .env.audit file was created.
  ) else (
    >".env.audit" echo APPWRITE_API_KEY=PASTE_READ_ONLY_API_KEY_HERE
  )
  echo.
  echo Paste your temporary READ-ONLY Appwrite API key in .env.audit.
  echo Then save Notepad and close it. The key will never be printed.
  start /wait notepad.exe ".env.audit"
)

node "tools\check-appwrite.mjs"
set RESULT=%ERRORLEVEL%
echo.
if not "%RESULT%"=="0" echo Audit finished with items that need attention. See the report above.
if "%RESULT%"=="0" echo No blocking configuration issue was detected by the automated checks.
echo.
pause
exit /b %RESULT%
