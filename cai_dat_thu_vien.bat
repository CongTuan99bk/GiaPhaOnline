@echo off
chcp 65001 > nul
title Cai Dat Thu Vien

if not exist "venv" python -m venv venv
call venv\Scripts\activate.bat

echo [1] Thu mirror Tsinghua...
pip install -r requirements.txt -i https://pypi.tuna.tsinghua.edu.cn/simple --trusted-host pypi.tuna.tsinghua.edu.cn -q
if not errorlevel 1 goto :ok

echo [2] Thu mirror Aliyun...
pip install -r requirements.txt -i https://mirrors.aliyun.com/pypi/simple --trusted-host mirrors.aliyun.com -q
if not errorlevel 1 goto :ok

echo [3] Thu mirror USTC...
pip install -r requirements.txt -i https://mirrors.ustc.edu.cn/pypi/simple --trusted-host mirrors.ustc.edu.cn -q
if not errorlevel 1 goto :ok

echo [4] Thu PyPI chinh...
pip install -r requirements.txt --trusted-host pypi.org --trusted-host files.pythonhosted.org -q
if not errorlevel 1 goto :ok

echo.
echo =============================================
echo  [LOI] Tat ca cac mirror deu that bai.
echo  Vui long cai tay theo huong dan:
echo  1. Tat proxy cong ty tam thoi
echo  2. Chay lai start.bat
echo =============================================
pause
exit /b 1

:ok
echo.
echo  Cai dat thanh cong! Chay start.bat de khoi dong.
pause
