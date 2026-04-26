@echo off
echo =============================================
echo   BookEase — Building PowerPoint...
echo =============================================
echo.

REM Try 'python' first, then 'py' launcher
where python >nul 2>&1
if %ERRORLEVEL%==0 (
    python "%~dp0build_pptx.py"
    goto :done
)

where py >nul 2>&1
if %ERRORLEVEL%==0 (
    py "%~dp0build_pptx.py"
    goto :done
)

echo   ERROR: Python is not installed or not in PATH.
echo   Download Python from https://www.python.org/downloads/
echo   Make sure to check "Add Python to PATH" during install.

:done
echo.
pause
