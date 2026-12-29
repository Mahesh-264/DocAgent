@echo off
cd /d "%~dp0"
where py >nul 2>&1
if %errorlevel%==0 (
  set "PY=py -3"
) else (
  set "PY=python"
)
if not exist ".venv\Scripts\python.exe" (
  %PY% -m venv .venv || goto :failed
)
".venv\Scripts\python.exe" -m pip install -r requirements.txt || goto :failed
if not exist ".env" copy .env.example .env >nul
".venv\Scripts\python.exe" run.py || goto :failed
exit /b 0
:failed
echo Setup or startup failed. See README.md for help.
pause
exit /b 1
