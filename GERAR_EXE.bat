@echo off
chcp 65001 >nul
setlocal
cd /d "%~dp0"
echo ============================================
echo   Gerando os executaveis (.exe)
echo ============================================
echo.

where python >nul 2>nul
if errorlevel 1 (
    echo [ERRO] Python nao encontrado.
    echo Instale o Python 3.12 em https://www.python.org/downloads/
    echo e MARQUE a opcao "Add python.exe to PATH" na instalacao.
    echo Depois execute este arquivo de novo.
    pause
    exit /b 1
)

echo [1/3] Preparando ambiente isolado...
if not exist ".venv\Scripts\python.exe" python -m venv .venv
if errorlevel 1 goto erro

echo [2/3] Instalando bibliotecas (pode demorar alguns minutos)...
".venv\Scripts\python.exe" -m pip install --upgrade pip -q
".venv\Scripts\python.exe" -m pip install -r requirements.txt pyinstaller -q
if errorlevel 1 goto erro

echo [3/3] Gerando os executaveis...
".venv\Scripts\pyinstaller.exe" --onefile --noconfirm --log-level WARN --name auditoria_midia auditoria_midia.py
if errorlevel 1 goto erro
".venv\Scripts\pyinstaller.exe" --onefile --noconfirm --log-level WARN --name fingerprint_video fingerprint_video.py
if errorlevel 1 goto erro

echo.
echo ============================================
echo   PRONTO! Os executaveis estao na pasta "dist":
echo     dist\auditoria_midia.exe
echo     dist\fingerprint_video.exe
echo ============================================
start "" "%~dp0dist"
pause
exit /b 0

:erro
echo.
echo [ERRO] Algo deu errado. Veja as mensagens acima.
pause
exit /b 1
