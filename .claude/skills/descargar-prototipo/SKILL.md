---
name: descargar-prototipo
description: Genera un HTML único y autosuficiente (CSS, JS con Vue, fuentes e imágenes embebidos) a partir de un prototipo de este repo (carpeta <nombre>/index.html) para que Jon se lo descargue y funcione offline con doble clic. Úsala cuando pida «generame un archivo HTML independiente / descargable / único» de un prototipo o de su URL de GitHub Pages.
---

# descargar-prototipo — HTML único descargable de un prototipo

Jon no puede instalar Node ni servir el repo en su equipo: necesita **un solo `.html`** que abra con doble clic. Esta skill lo genera y lo verifica.

## Pasos

1. **Identifica la carpeta del prototipo** a partir de la URL (`…/r4-prototipos/<carpeta>/` → `<carpeta>/index.html` en la raíz del repo). Si la URL de Pages es de una versión que aún no está en `main`, comprueba antes que el código está commiteado y subido.
2. **Instala esbuild en el scratchpad** (el entorno cloud sí tiene npm; Jon no lo necesita):
   ```bash
   mkdir -p $SCRATCH/bundler && cd $SCRATCH/bundler && npm init -y >/dev/null && npm i esbuild
   ```
3. **Genera el HTML** (desde la raíz del repo; salida en el scratchpad):
   ```bash
   NODE_PATH=$SCRATCH/bundler/node_modules node .claude/skills/descargar-prototipo/build.js <carpeta> $SCRATCH/<carpeta>.html
   ```
   El script lee `<carpeta>/index.html` (título, `<link rel="stylesheet">` locales en orden y el `<script type="module">` de arranque), empaqueta el JS con esbuild, convierte los `new URL('…/assets/…', import.meta.url).href` en data URIs (si es `'…/assets/<dir>/' + f`, incluye **todos** los archivos de `<dir>`: los nombres se componen en tiempo de ejecución), embebe las fuentes de Google (solo `latin`, woff2) y comprime todo con gzip dentro del HTML.
4. **Verifica sin red** (Playwright está instalado globalmente), con un parámetro por cada escenario/pantalla relevante:
   ```bash
   NODE_PATH=$(npm root -g) node .claude/skills/descargar-prototipo/verificar.js $SCRATCH/<carpeta>.html "?escenario=acciones" "?escenario=fondos"
   ```
   Debe dar `rotas: 0`, filas/imágenes coherentes con la página real y «sin errores». Compara el nº de imágenes con la versión servida si dudas. Haz además una captura/interacción propia (p. ej. abrir un popover) para ver que no está solo «pintado».
5. **Entrega con `SendUserFile`** (`display: "attach"`) y explica en 3-4 líneas: qué lleva dentro, que funciona offline, que es una foto del estado actual (si el prototipo cambia, se regenera) y los parámetros de URL del Facilitador (`?escenario=…`), que algunos navegadores ignoran en `file://`.

## Lecciones (por qué está hecho así — no lo cambies sin motivo)

- **Mantén el archivo por debajo de ~1 MB.** La primera versión pesaba 1,6 MB (todo en base64 sin comprimir) y a Jon le llegó **cortada**: página en blanco, con el primer `<script>` y sin el segundo. Por eso el JS, el CSS y las imágenes van en un bloque `#p` comprimido con gzip y se descomprimen con `DecompressionStream` al abrir (767 KB para R4Table). El script avisa si supera 1 MB.
- **Las fuentes solo en `latin`** (cubre español y €): cada subconjunto extra añade ~40 KB por peso. Se piden a Google con un User-Agent moderno para obtener woff2 (con otro UA devuelve TTF). Nombre de caché por **hash de la URL** (con el final de la URL se pisaban archivos).
- **Incluye todos los logos de la carpeta**, no solo los que «aparecen» en el código: la búsqueda por nombre en el bundle minificado se dejaba logos (en la tabla faltaban 23 de 25).
- **Un bloque de datos grande no debe contener `</script`** ni cortarse: el payload es base64, así que es seguro; el HTML de las fuentes pasa por `esc()`.
- Si falla el arranque, el HTML muestra el motivo en pantalla en vez de quedarse en blanco.
- Teleports a `.template-detail__overlay`, container queries y el Facilitador funcionan igual que en Pages: no hay que tocar nada del código del prototipo.

## Límites conocidos

- Requiere un navegador actual (Chrome/Edge/Firefox/Safari 16.4+) por `DecompressionStream`.
- Los prototipos que hagan `fetch` de archivos locales o usen recursos externos (fuera de Google Fonts) no quedarán autosuficientes: habría que embeberlos en el script.
- No incluye fuentes de otros alfabetos (griego, cirílico).
