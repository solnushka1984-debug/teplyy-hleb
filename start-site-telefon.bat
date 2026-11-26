@echo off
chcp 65001 >nul
title Server: Teplyy khleb (dostup s telefona)
cd /d "%~dp0"
echo Zapuskayem server s dostupom po wifi. Soglasite okno "Kontrol zacheta UAC".
powershell -NoProfile -ExecutionPolicy Bypass -Command "Start-Process powershell -Verb RunAs -ArgumentList '-NoProfile','-ExecutionPolicy','Bypass','-File','\"%~dp0start-server.ps1\"','-Lan','-Port','8080'"
timeout /t 3 /nobreak >nul
echo V novom okne budet napisan adres vida: http://192.168.x.x:8080/index.html
echo Otkroyte ego na telefone v TOY ZHE wifi-seti.
pause
