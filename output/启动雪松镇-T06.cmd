@echo off
chcp 65001 >nul
title Cedar Town - T06
cd /d "%~dp0.."
if exist "%ProgramFiles%\nodejs\node.exe" (
  "%ProgramFiles%\nodejs\node.exe" server\launch.js --t06
) else (
  node server\launch.js --t06
)
if errorlevel 1 pause
