@echo off
echo ===================================================
echo     Launching BookEase Web UI (React + Node + C++)
echo ===================================================
echo.

cd "%~dp0bookease-api"
if not exist "node_modules\" (
    echo [API] Installing Node.js dependencies for the first time...
    call npm install express cors
)

echo [API] Starting Node.js backend server...
start "BookEase API Server" cmd /c "node server.js"

cd "%~dp0bookease-react"
if not exist "node_modules\" (
    echo [React] Installing frontend dependencies for the first time...
    call npm install
)

echo [React] Starting Web UI Development Server...
start "BookEase Web UI" cmd /c "npm run dev -- --open"

echo.
echo ===================================================
echo   Everything is running!
echo   A browser window will open automatically.
echo.
echo   [IMPORTANT]: Keep this window open. 
echo   Press any key HERE when you want to stop the servers.
echo ===================================================
pause >nul

echo Stopping servers...
taskkill /FI "WindowTitle eq BookEase API Server*" /T /F >nul 2>&1
taskkill /FI "WindowTitle eq BookEase Web UI*" /T /F >nul 2>&1
echo Done.
