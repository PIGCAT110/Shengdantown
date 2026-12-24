@echo off
chcp 65001 >nul
title Cedar Town - T21
cd /d "%~dp0.."
if exist "%ProgramFiles%\nodejs\node.exe" (
  "%ProgramFiles%\nodejs\node.exe" server\launch.js --t21
) else (
  node server\launch.js --t21
)
if errorlevel 1 pause
