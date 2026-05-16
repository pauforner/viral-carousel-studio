# Generador de Carruseles Virales

App local para generar carruseles de imágenes virales para Instagram y TikTok usando IA. Funciona en tu propio ordenador con tu cuenta de OpenAI.

**4 modos:**
- **Generar** — crea un carrusel desde cero a partir de un concepto, con o sin imagen de referencia.
- **Analizar** — pega la URL de un carrusel viral de TikTok o Instagram y obtén un prompt detallado para replicarlo.
- **Escrapear Instagram** — encuentra los carruseles más virales de Instagram filtrando por keywords.
- **Escrapear TikTok** — encuentra los carruseles más virales de TikTok filtrando por hashtags.

---

## Requisitos

1. **Node.js (versión LTS)** — descárgalo gratis desde [nodejs.org](https://nodejs.org/). Instálalo aceptando todas las opciones por defecto. Solo necesitas hacer esto una vez.
2. **Una cuenta de OpenAI con créditos** — crea una API key en [platform.openai.com/api-keys](https://platform.openai.com/api-keys). Te la pediremos en el primer arranque.
3. **(Opcional) Una cuenta de Apify** — solo si quieres usar los modos **Escrapear** o **Analizar**. Crea una API key en [console.apify.com/account/integrations](https://console.apify.com/account/integrations).

> No necesitas base de datos, servidor cloud ni ningún otro servicio. Todo corre localmente en tu ordenador.

---

## Instalación

### macOS

1. Descarga el ZIP desde el enlace que te hayan enviado y descomprímelo.
2. Abre la aplicación **Terminal** (búscala con Spotlight: Cmd+Espacio → escribe "Terminal").
3. Arrastra la carpeta descomprimida a la ventana de Terminal y pulsa Enter. Verás algo como `cd /Users/tu-nombre/Downloads/carousel-generator-...`.
4. Escribe `chmod +x start.command` y pulsa Enter. Esto solo hace falta una vez.
5. Vuelve al Finder y haz **doble click** en `start.command`.

Si macOS te dice "no se puede abrir porque proviene de un desarrollador no identificado":
- Haz **click derecho** sobre `start.command` → **Abrir** → en el diálogo, pulsa **Abrir** otra vez.

### Windows

1. Descarga el ZIP desde el enlace que te hayan enviado y descomprímelo.
2. Abre la carpeta descomprimida y haz **doble click** en `start.bat`.

Si Windows SmartScreen bloquea el script:
- Click en **Más información** → **Ejecutar de todos modos**.

---

## Primera ejecución

La primera vez que abras el launcher:

1. Instalará las dependencias (1-2 min).
2. Compilará la aplicación (1-2 min).
3. Abrirá tu navegador en `http://localhost:3000`.
4. Te llevará automáticamente a la pantalla de configuración (`/setup`).

En esa pantalla:

- Pega tu **OpenAI API key** (obligatoria). Empieza por `sk-...`.
- Pega tu **Apify API token** (opcional, solo si vas a usar Escrapear o Analizar).
- Pulsa **Probar conexión** si quieres verificar que la OpenAI key funciona.
- Pulsa **Guardar y empezar**.

Listo. Ya puedes generar carruseles.

> Los siguientes arranques son mucho más rápidos (sin instalación ni compilación) y van directos a la app.

---

## Coste

Cada imagen generada consume créditos de **tu cuenta de OpenAI** (no la mía, no la de nadie más). El modelo usado es `gpt-image-2` en calidad `medium`.

- **Generación inicial**: la app usa la **Batch API** de OpenAI, que tiene un **50% de descuento** respecto a la generación síncrona. A cambio, la generación puede tardar entre 5 y 30 minutos (puedes cerrar la pestaña y volver más tarde — el progreso se guarda automáticamente).
- **Regeneración de una imagen concreta**: usa la API síncrona (más rápida pero al precio normal). Está pensada para iterar.

Si usas los modos **Escrapear** o **Analizar**, también se consumen créditos de tu cuenta de Apify (cantidades muy pequeñas; el plan gratuito de Apify suele bastar).

---

## Resetear o cambiar tus API keys

**Opción A (desde la app):**
- Vuelve a abrir `http://localhost:3000/setup` en el navegador.
- Pulsa **Resetear claves**, o sobrescribe los campos con las nuevas y pulsa **Actualizar**.

**Opción B (manual):**
- Borra el archivo `config.local.json` que está en la carpeta del proyecto.
- Borra la cookie `setup_done` de tu navegador (DevTools → Application → Cookies → localhost).
- Vuelve a lanzar la app — te llevará otra vez al setup.

---

## Actualizar a una nueva versión

1. Descarga el nuevo ZIP.
2. Descomprímelo en una carpeta distinta (no sobreescribas la antigua todavía).
3. Copia tu `config.local.json` antiguo dentro de la carpeta nueva.
4. Lanza la nueva versión desde su launcher. Tus keys se mantienen sin reconfigurar.
5. Si todo funciona, puedes borrar la carpeta antigua.

---

## Troubleshooting

**"Permission denied" al hacer doble click en `start.command` (Mac):**
Abre Terminal y ejecuta `chmod +x /ruta/al/start.command` (puedes arrastrar el archivo después de `chmod +x` para copiar la ruta).

**"El puerto 3000 ya está en uso":**
Cierra cualquier otra instancia de la app o ejecuta desde Terminal:
```
PORT=3001 npm run start
```
Y abre `http://localhost:3001`.

**El navegador no se abre solo:**
Abre tu navegador manualmente y entra a `http://localhost:3000`.

**Antivirus de Windows bloquea `start.bat`:**
Es un falso positivo (los antivirus a veces flaggean scripts `.bat` que llaman a `npm`). Añade una excepción para la carpeta o ejecuta los comandos manualmente desde una terminal:
```
npm install
npm run build
npm run start
```

**"OpenAI API key not configured":**
Tu `config.local.json` está vacío o se ha borrado. Ve a `http://localhost:3000/setup` y vuelve a introducir tu key.

**Quiero ver dónde se guardan mis keys:**
Están en `config.local.json` en la raíz de la carpeta del proyecto. Es un archivo de texto JSON sencillo. Permisos `0600` (solo tu usuario puede leerlo).

---

## ¿Cómo cierro la aplicación?

- **Mac:** vuelve a la ventana de Terminal que abrió `start.command` y pulsa **Ctrl+C**. O simplemente cierra esa ventana.
- **Windows:** vuelve a la ventana de cmd que abrió `start.bat` y pulsa **Ctrl+C**. O ciérrala.

Tus keys y configuración se conservan para la próxima vez.
