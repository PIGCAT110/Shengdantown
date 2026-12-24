@echo off
chcp 65001 >nul
title Cedar Town - T10
cd /d "%~dp0.."
if exist "%ProgramFiles%\nodejs\node.exe" (
  "%ProgramFiles%\nodejs\node.exe" server\launch.js --t10
) else (
  node server\launch.js --t10
)
if errorlevel 1 pause
