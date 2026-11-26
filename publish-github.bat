@echo off
chcp 65001 >nul
title Publish site to GitHub
cd /d "%~dp0"
powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0publish-github.ps1"
echo.
echo Konets. Zakroyte okno ili nazhmite lyubuyu klavishe.
pause
