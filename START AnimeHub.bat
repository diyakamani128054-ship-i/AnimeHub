@echo off
title AnimeHub - Offline Edition
set "SITE=%~dp0AnimeHub-Offline\index.html"
if not exist "%SITE%" (
    echo.
    echo AnimeHub could not be found at:
    echo   %SITE%
    echo.
    echo Keep the "AnimeHub-Offline" folder next to this shortcut.
    echo.
    pause
    exit /b 1
)
start "" "%SITE%"
exit /b 0
