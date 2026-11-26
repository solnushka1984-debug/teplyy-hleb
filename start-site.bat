@echo off
chcp 65001 >nul
title Server: Teplyy khleb (localhost:8080)
cd /d "%~dp0"
echo Zapuskayem lokalnyy sayt...
start "Teplyy khleb - server (zakroyte eto okno, chtoby ostanovit)" powershell -NoProfile -ExecutionPolicy Bypass -File start-server.ps1 -Port 8080
timeout /t 2 /nobreak >nul
start "" "http://localhost:8080/index.html"
