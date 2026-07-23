@echo off
setlocal EnableExtensions

cd /d "%~dp0"
if errorlevel 1 (
  echo [ERROR] Could not open folder: %~dp0
  pause
  exit /b 1
)

if not exist "package.json" (
  echo [ERROR] Charades app not found in:
  echo   %CD%
  pause
  exit /b 1
)

where npm >nul 2>&1
if errorlevel 1 (
  echo [ERROR] npm was not found. Install Node.js from https://nodejs.org
  echo Then close this window and run run_charades.bat again.
  pause
  exit /b 1
)

echo.
echo === Charades ===
echo Folder: %CD%
echo.

echo Installing dependencies...
call npm.cmd install
if errorlevel 1 (
  echo [ERROR] npm install failed.
  pause
  exit /b 1
)

echo.
echo Starting server on http://localhost:5555 ...
start "Charades Server" /D "%CD%" cmd /k "npm.cmd run dev"

echo Waiting for the server...
timeout /t 4 /nobreak >nul

echo Opening browser...
start "" "http://localhost:5555/"

echo.
echo If the page is blank, wait 2 seconds and refresh.
echo Keep the "Charades Server" window open while you play.
echo.
pause
