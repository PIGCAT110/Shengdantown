@echo off
chcp 65001 >nul
title Cedar Town - T22 Preview
cd /d "%~dp0.."
if exist "%ProgramFiles%\nodejs\node.exe" (
  "%ProgramFiles%\nodejs\node.exe" scripts\try-t22.js
) else (
  node scripts\try-t22.js
)
if errorlevel 1 pause
