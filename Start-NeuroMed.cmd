@echo off
setlocal
cd /d "%~dp0"
if not exist ".venv\Scripts\python.exe" (
    echo Install the environment first. See studio\README.md
    pause
    exit /b 1
)
set OMP_NUM_THREADS=2
echo NeuroMed AI - http://127.0.0.1:8148/
".venv\Scripts\python.exe" -m uvicorn app:app --app-dir vercel-deploy --host 127.0.0.1 --port 8148
if errorlevel 1 pause
