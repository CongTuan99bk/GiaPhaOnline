@echo off
chcp 65001 > nul
title Gia Pha Ho Le - Server

echo.
echo  =============================================
echo   WEBSITE GIA PHA HO LE
echo  =============================================
echo.

python --version > nul 2>&1
if errorlevel 1 (
    echo  [LOI] Chua cai Python!
    echo  Tai tai: https://www.python.org/downloads/
    echo  Tick "Add Python to PATH" khi cai!
    pause
    exit /b 1
)

if not exist "venv" (
    echo  [1/3] Tao moi truong ao...
    python -m venv venv
)

echo  [2/3] Kich hoat...
call venv\Scripts\activate.bat

python -c "import fastapi, sqlalchemy, bcrypt, uvicorn" 2>nul
if not errorlevel 1 goto :start

echo  [3/3] Cai dat thu vien...
pip install -r requirements.txt -q --disable-pip-version-check
if errorlevel 1 (
    echo  [LOI] Cai dat that bai!
    pause
    exit /b 1
)

:start
echo.
echo  =============================================
echo   Server: http://localhost:8000
echo   Admin:  admin / admin123
echo  =============================================
echo.
start /b "" cmd /c "timeout /t 2 /nobreak > nul && start http://localhost:8000"
python run.py
pause
