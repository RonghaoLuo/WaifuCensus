@echo off
setlocal
cd /d "%~dp0"
set "NODE_EXE=node.exe"
where.exe node.exe >nul 2>&1
if errorlevel 1 (
    set "NODE_EXE=%USERPROFILE%\.cache\codex-runtimes\codex-primary-runtime\dependencies\node\bin\node.exe"
    if not exist "%USERPROFILE%\.cache\codex-runtimes\codex-primary-runtime\dependencies\node\bin\node.exe" (
        echo Node.js was not found. Install Node.js LTS from https://nodejs.org/ and reopen Start.cmd.
        pause
        exit /b 1
    )
)
set "PORT=4173"
start "" http://127.0.0.1:4173
"%NODE_EXE%" server.mjs
pause
