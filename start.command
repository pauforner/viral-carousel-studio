#!/bin/bash
set -e

cd "$(dirname "$0")"

echo "=== Generador de Carruseles Virales ==="
echo ""

# 1. Comprobar Node.js
if ! command -v node >/dev/null 2>&1; then
  echo "ERROR: Node.js no está instalado."
  echo ""
  echo "Descárgalo desde https://nodejs.org (versión LTS) e instálalo."
  echo "Después vuelve a hacer doble click en este archivo."
  echo ""
  open "https://nodejs.org/" 2>/dev/null || true
  read -n 1 -s -r -p "Pulsa cualquier tecla para cerrar..."
  exit 1
fi

NODE_VERSION=$(node -v)
echo "Node.js detectado: $NODE_VERSION"
echo ""

# 2. Instalar dependencias si no existen o si package.json es más nuevo
INSTALL_MARKER="node_modules/.installed-marker"
if [ ! -d "node_modules" ] || [ "package.json" -nt "$INSTALL_MARKER" ]; then
  echo "Instalando dependencias (1-2 minutos, solo la primera vez)..."
  npm install
  touch "$INSTALL_MARKER"
  echo ""
fi

# 3. Compilar si no existe o si hay cambios en package.json
if [ ! -d ".next" ] || [ ! -f ".next/BUILD_ID" ] || [ "package.json" -nt ".next/BUILD_ID" ]; then
  echo "Compilando aplicación (1-2 minutos, solo la primera vez)..."
  npm run build
  echo ""
fi

# 4. Lanzar servidor y abrir navegador
echo "Iniciando servidor en http://localhost:3000"
echo ""
echo "Para CERRAR la aplicación: pulsa Ctrl+C en esta ventana o ciérrala."
echo ""

( sleep 3 && open "http://localhost:3000" ) &
exec npm run start
