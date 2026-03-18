@echo off
chcp 65001 > nul
title Cap Nhat Thong Tin Website

call venv\Scripts\activate.bat 2>nul
python doi_ten.py
pause
