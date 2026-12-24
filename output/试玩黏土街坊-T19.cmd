@echo off
chcp 65001 >nul
title Cedar Town - T19 Preview
cd /d "%~dp0.."
if exist "%ProgramFiles%\nodejs\node.exe" (
  "%ProgramFiles%\nodejs\node.exe" scripts\try-t19.js
) else (
  node scripts\try-t19.js
)
if errorlevel 1 pause
