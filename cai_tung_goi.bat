@echo off
chcp 65001 > nul
title Cai Tung Goi Thu Vien

if not exist "venv" python -m venv venv
call venv\Scripts\activate.bat

set MIRROR=-i https://pypi.tuna.tsinghua.edu.cn/simple --trusted-host pypi.tuna.tsinghua.edu.cn

echo Cai fastapi...
pip install fastapi==0.100.1 %MIRROR% -q
echo Cai uvicorn...
pip install uvicorn==0.23.2 %MIRROR% -q
echo Cai sqlalchemy...
pip install sqlalchemy==2.0.23 %MIRROR% -q
echo Cai bcrypt...
pip install bcrypt==4.0.1 %MIRROR% -q
echo Cai python-jose...
pip install "python-jose[cryptography]==3.3.0" %MIRROR% -q
echo Cai python-multipart...
pip install python-multipart==0.0.6 %MIRROR% -q
echo Cai jinja2...
pip install jinja2==3.1.2 %MIRROR% -q
echo Cai aiofiles...
pip install aiofiles==23.2.1 %MIRROR% -q
echo Cai pydantic...
pip install pydantic==1.10.13 %MIRROR% -q

echo.
echo Kiem tra...
python -c "import fastapi, sqlalchemy, bcrypt, uvicorn; print('OK - Tat ca thu vien da san sang!')"
if errorlevel 1 (
    echo [LOI] Van con thieu thu vien.
) else (
    echo Chay start.bat de khoi dong server!
)
pause
