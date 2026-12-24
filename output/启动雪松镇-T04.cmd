@echo off
chcp 65001 >nul
title Cedar Town - T04
cd /d "%~dp0.."
if exist "%ProgramFiles%\nodejs\node.exe" (
  "%ProgramFiles%\nodejs\node.exe" server\launch.js
) else (
  node server\launch.js
)
if errorlevel 1 pause
