@echo off
chcp 65001 >nul
title Cedar Town - T26
cd /d "%~dp0.."
if exist "%ProgramFiles%\nodejs\node.exe" (
  "%ProgramFiles%\nodejs\node.exe" server\launch.js --t26
) else (
  node server\launch.js --t26
)
if errorlevel 1 pause
