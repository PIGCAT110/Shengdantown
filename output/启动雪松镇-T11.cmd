@echo off
chcp 65001 >nul
title Cedar Town - T11
cd /d "%~dp0.."
if exist "%ProgramFiles%\nodejs\node.exe" (
  "%ProgramFiles%\nodejs\node.exe" server\launch.js --t11
) else (
  node server\launch.js --t11
)
if errorlevel 1 pause
