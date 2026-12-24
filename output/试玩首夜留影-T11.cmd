@echo off
chcp 65001 >nul
title Cedar Town - T11 Preview
cd /d "%~dp0.."
if exist "%ProgramFiles%\nodejs\node.exe" (
  "%ProgramFiles%\nodejs\node.exe" scripts\try-t11.js
) else (
  node scripts\try-t11.js
)
if errorlevel 1 pause
