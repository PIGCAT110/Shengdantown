@echo off
chcp 65001 >nul
title Cedar Town - T42
cd /d "%~dp0.."
if exist "%ProgramFiles%\nodejs\node.exe" (
  "%ProgramFiles%\nodejs\node.exe" server\launch.js --t42
) else (
  node server\launch.js --t42
)
if errorlevel 1 pause

