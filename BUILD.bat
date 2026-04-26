@echo off
echo =============================================
echo   BookEase - Building...
echo =============================================
set PATH=C:\MinGW\bin;%PATH%

g++ -std=c++11 -Wall -static -o "%~dp0BookEase.exe" ^
    "%~dp0main.cpp" ^
    "%~dp0Booking.cpp" ^
    "%~dp0Customer.cpp" ^
    "%~dp0Reservation.cpp" ^
    "%~dp0WalkIn.cpp" ^
    "%~dp0BookingManager.cpp"

if %ERRORLEVEL%==0 (
    echo.
    echo   BUILD SUCCESSFUL! BookEase.exe is ready.
    echo   You can now double-click RUN.bat to launch.
) else (
    echo.
    echo   BUILD FAILED. Check errors above.
)
echo.
pause
