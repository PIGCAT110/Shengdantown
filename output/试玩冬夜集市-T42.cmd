@echo off
chcp 65001 >nul
title Cedar Town - T42 Fair
cd /d "%~dp0.."
if exist "%ProgramFiles%\nodejs\node.exe" (
  "%ProgramFiles%\nodejs\node.exe" scripts\try-t41.js --t42
) else (
  node scripts\try-t41.js --t42
)
if errorlevel 1 pause

