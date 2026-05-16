@echo off
setlocal
cd /d "%~dp0"

echo === Generador de Carruseles Virales ===
echo.

where node >nul 2>nul
if errorlevel 1 (
  echo ERROR: Node.js no esta instalado.
  echo.
  echo Descargalo desde https://nodejs.org ^(version LTS^) e instalalo.
  echo Despues vuelve a hacer doble click en este archivo.
  echo.
  start https://nodejs.org/
  pause
  exit /b 1
)

for /f "tokens=*" %%i in ('node -v') do set NODE_VERSION=%%i
echo Node.js detectado: %NODE_VERSION%
echo.

if not exist "node_modules\.installed-marker" goto :install
for %%I in (package.json) do set PKG_TIME=%%~tI
for %%I in (node_modules\.installed-marker) do set MARKER_TIME=%%~tI
if "%PKG_TIME%" gtr "%MARKER_TIME%" goto :install
goto :build_check

:install
echo Instalando dependencias ^(1-2 minutos, solo la primera vez^)...
call npm install
if errorlevel 1 (
  echo ERROR durante npm install.
  pause
  exit /b 1
)
echo. > "node_modules\.installed-marker"
echo.

:build_check
if not exist ".next\BUILD_ID" goto :build
goto :run

:build
echo Compilando aplicacion ^(1-2 minutos, solo la primera vez^)...
call npm run build
if errorlevel 1 (
  echo ERROR durante npm run build.
  pause
  exit /b 1
)
echo.

:run
echo Iniciando servidor en http://localhost:3000
echo.
echo Para CERRAR la aplicacion: pulsa Ctrl+C en esta ventana o cierrala.
echo.

start "" "http://localhost:3000"
call npm run start
