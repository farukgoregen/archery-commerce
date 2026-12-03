@echo off
rem Cift tikla: Docker, veritabani ve siteyi baslatir, tarayiciyi acar. Kapatmak icin pencerede Ctrl+C.
powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0scripts\start.ps1" %*
pause
