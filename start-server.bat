@echo off
echo ===================================================
echo   SriMart Local Server Launcher
echo ===================================================
echo.
echo Starting local web server...
echo.

:: Start http-server with -y auto-confirm to avoid npm installation prompts
start "SriMart Server Process" /min npx -y http-server -p 8080

:: Wait 3 seconds for the server to bind to port 8080
echo Waiting for server to initialize...
ping 127.0.0.1 -n 4 > nul

:: Open the default browser to the root redirect page
echo Opening browser at http://localhost:8080/ ...
start "" "http://localhost:8080/"

echo.
echo Server is running! Close this command window to stop the server.
echo.
pause
