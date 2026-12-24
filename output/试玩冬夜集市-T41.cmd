@echo off
chcp 65001 >nul
title Cedar Town - T41 Fair
cd /d "%~dp0.."
if exist "%ProgramFiles%\nodejs\node.exe" (
  "%ProgramFiles%\nodejs\node.exe" scripts\try-t41.js
) else (
  node scripts\try-t41.js
)
if errorlevel 1 pause

