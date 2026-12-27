@echo off
rem PresentMon trenger administrator for aa lese hendelsesloggen i Windows.
powershell -NoProfile -Command "Start-Process powershell -Verb RunAs -ArgumentList '-NoProfile -ExecutionPolicy Bypass -File \"%~dp0opptak-test.ps1\"'"
