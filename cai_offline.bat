@echo off
chcp 65001 > nul
title Cai Dat Offline - Gia Pha Ho Le

echo.
echo  =============================================
echo   CAI DAT OFFLINE - GIA PHA HO LE
echo  =============================================
echo.

if not exist "venv" (
    python -m venv venv
)
call venv\Scripts\activate.bat

if not exist "packages" (
    echo  [LOI] Khong tim thay thu muc "packages"!
    echo  Vui long doc file HUONG_DAN_OFFLINE.txt
    pause
    exit /b 1
)

echo  Dang cai dat tu thu muc packages...
pip install --no-index --find-links=packages -r requirements.txt

python -c "import fastapi, sqlalchemy, bcrypt, uvicorn; print('OK')" 2>nul
if errorlevel 1 (
    echo  [LOI] Cai dat that bai hoac thieu goi.
    echo  Kiem tra lai thu muc packages.
    pause
    exit /b 1
)

echo.
echo  Cai dat thanh cong! Chay start.bat de khoi dong.
pause
