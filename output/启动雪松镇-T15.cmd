@echo off
chcp 65001 >nul
title Cedar Town - T15
cd /d "%~dp0.."
if exist "%ProgramFiles%\nodejs\node.exe" (
  "%ProgramFiles%\nodejs\node.exe" server\launch.js --t15
) else (
  node server\launch.js --t15
)
if errorlevel 1 pause
