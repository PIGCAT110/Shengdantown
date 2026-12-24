@echo off
chcp 65001 >nul
title Cedar Town - T16 Preview
cd /d "%~dp0.."
if exist "%ProgramFiles%\nodejs\node.exe" (
  "%ProgramFiles%\nodejs\node.exe" scripts\try-t16.js
) else (
  node scripts\try-t16.js
)
if errorlevel 1 pause
