@echo off
chcp 65001 >nul
title Cedar Town - T15 Preview
cd /d "%~dp0.."
if exist "%ProgramFiles%\nodejs\node.exe" (
  "%ProgramFiles%\nodejs\node.exe" scripts\try-t15.js
) else (
  node scripts\try-t15.js
)
if errorlevel 1 pause
