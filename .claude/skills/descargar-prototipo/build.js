// Empaqueta un prototipo (<carpeta>/index.html) en UN solo HTML descargable y autosuficiente.
// Uso:  NODE_PATH=<dir con esbuild>/node_modules node build.js <carpeta-prototipo> <salida.html> [raíz-del-repo]
// Ej.:  node build.js r4-table-v2-calendario-actual /ruta/salida/r4-table-v2-calendario-actual.html
// Qué hace: lee <carpeta>/index.html (título, CSS locales en orden, módulo de arranque), empaqueta el JS con esbuild (Vue incluido),
// sustituye `new URL('…/assets/…', import.meta.url).href` por data URIs, embebe las fuentes de Google (solo subconjunto latin, woff2) y
// comprime (gzip) CSS + JS + imágenes dentro del propio HTML (se descomprime al abrir con DecompressionStream).
const esbuild = require('esbuild'); const fs = require('fs'); const path = require('path'); const zlib = require('zlib'); const crypto = require('crypto'); const cp = require('child_process')
const [, , carpeta, salida, rootArg] = process.argv
if (!carpeta || !salida) { console.error('Uso: node build.js <carpeta-prototipo> <salida.html> [raíz]'); process.exit(1) }
const ROOT = path.resolve(rootArg || process.cwd()); const DIR = path.join(ROOT, carpeta); const SRC = path.join(ROOT, 'src')
const idx = fs.readFileSync(path.join(DIR, 'index.html'), 'utf8')
const title = (idx.match(/<title>([^<]*)<\/title>/) || [, carpeta])[1]
const mime = { '.svg': 'image/svg+xml', '.png': 'image/png', '.webp': 'image/webp', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.gif': 'image/gif' }
const dataUri = (f) => `data:${mime[path.extname(f).toLowerCase()] || 'application/octet-stream'};base64,${fs.readFileSync(f).toString('base64')}`
const walk = (d) => fs.readdirSync(d, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(path.join(d, e.name)) : [path.join(d, e.name)]))

// 1) Recursos referenciados por new URL(..., import.meta.url).href → mapa global __R4_ASSETS (clave = ruta relativa a src/assets)
const assets = {}
const assetPlugin = { name: 'assets', setup(b) {
  b.onLoad({ filter: /\.js$/ }, (a) => {
    if (!a.path.startsWith(SRC)) return null
    let s = fs.readFileSync(a.path, 'utf8'); let ch = false
    // dinámico: new URL('../assets/<dir>/' + f, import.meta.url).href → se incluyen TODOS los archivos de <dir>
    s = s.replace(/new URL\('((?:\.\.\/)+)assets\/([^']*?)\/' \+ (\w+), import\.meta\.url\)\.href/g, (m, up, dir, v) => {
      ch = true; const base = path.join(SRC, 'assets', dir)
      if (fs.existsSync(base)) for (const f of walk(base)) assets[path.relative(path.join(SRC, 'assets'), f)] = dataUri(f)
      return `(globalThis.__R4_ASSETS[${JSON.stringify(dir + '/')} + ${v}] || '')`
    })
    // estático: new URL('../assets/x.webp', import.meta.url).href
    s = s.replace(/new URL\('((?:\.\.\/)+)assets\/([^']+)', import\.meta\.url\)\.href/g, (m, up, rel) => {
      ch = true; assets[rel] = dataUri(path.join(SRC, 'assets', rel)); return `(globalThis.__R4_ASSETS[${JSON.stringify(rel)}] || '')`
    })
    return ch ? { contents: s, loader: 'js' } : null
  }) } }

;(async () => {
  // 2) JS: el módulo de arranque del index.html (sus imports relativos se resuelven desde la carpeta del prototipo)
  const mod = (idx.match(/<script type="module">([\s\S]*?)<\/script>/) || [])[1]
  if (!mod) throw new Error('No encuentro <script type="module"> en ' + carpeta + '/index.html')
  const js = await esbuild.build({ stdin: { contents: mod, resolveDir: DIR, sourcefile: 'entry.js' }, bundle: true, write: false, format: 'iife', minify: true, target: 'es2020', plugins: [assetPlugin], legalComments: 'none' })
  const code = js.outputFiles[0].text
  // 3) CSS: los <link rel="stylesheet"> locales, en el orden del index.html
  const hrefs = [...idx.matchAll(/<link[^>]*rel="stylesheet"[^>]*>/g)].map((m) => (m[0].match(/href="([^"]+)"/) || [])[1]).filter((h) => h && !/^https?:/.test(h))
  const css = await esbuild.build({ stdin: { contents: hrefs.map((h) => `@import "${path.resolve(DIR, h)}";`).join('\n'), resolveDir: DIR, loader: 'css' }, bundle: true, write: false, minify: true, loader: { '.svg': 'dataurl', '.png': 'dataurl', '.webp': 'dataurl', '.woff2': 'dataurl' } })
  // 4) Fuentes de Google (subconjunto latin; woff2 → base64). Se piden con un User-Agent moderno para obtener woff2.
  const faces = []
  const gfLink = (idx.match(/href="(https:\/\/fonts\.googleapis\.com\/css2[^"]+)"/) || [])[1]
  if (gfLink) {
    const cache = path.join(require('os').tmpdir(), 'descargar-prototipo-fonts'); fs.mkdirSync(cache, { recursive: true })
    const ua = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0 Safari/537.36'
    const gf = cp.execSync(`curl -sS -m 30 -A "${ua}" "${gfLink.replace(/&amp;/g, '&')}"`).toString()
    for (const m of gf.matchAll(/\/\* latin \*\/\s*(@font-face \{[^}]*\})/g)) {
      let face = m[1]; const u = face.match(/url\((https:[^)]+)\)/)[1]; const f = path.join(cache, crypto.createHash('md5').update(u).digest('hex') + '.woff2')
      if (!fs.existsSync(f)) cp.execSync(`curl -sS -m 30 -o "${f}" "${u}"`)
      faces.push(face.replace(u, 'data:font/woff2;base64,' + fs.readFileSync(f).toString('base64')).replace(/\s+/g, ' '))
    }
    if (!faces.length) console.warn('AVISO: no se pudieron embeber las fuentes de Google; el HTML usará la fuente del sistema.')
  }
  // 5) HTML final: fuentes en un <style> y el resto comprimido en #p (gzip + base64). Mantener < ~1 MB: un tope de adjuntos lo corta y la página queda en blanco.
  const esc = (x) => x.replace(/<\/(script|style)/gi, '<\\/$1')
  const payload = zlib.gzipSync(Buffer.from(JSON.stringify({ css: css.outputFiles[0].text, assets, js: code })), { level: 9 }).toString('base64')
  const html = `<!doctype html>
<html lang="es">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<title>${title}</title>
<!-- Archivo independiente generado a partir de la carpeta «${carpeta}»: fuentes embebidas y CSS, JavaScript (Vue 3 incluido) e imágenes comprimidos en el bloque #p. Funciona sin conexión: basta con abrirlo en el navegador. -->
<style>${esc(faces.join('\n'))}</style>
</head>
<body>
<div id="app"></div>
<script type="application/octet-stream" id="p">${payload}</script>
<script>
(async()=>{try{
const u=Uint8Array.from(atob(document.getElementById('p').textContent.trim()),c=>c.charCodeAt(0));
const t=await new Response(new Blob([u]).stream().pipeThrough(new DecompressionStream('gzip'))).text();
const d=JSON.parse(t);const st=document.createElement('style');st.textContent=d.css;document.head.appendChild(st);
globalThis.__R4_ASSETS=d.assets;(0,eval)(d.js);
}catch(e){document.body.textContent='No se pudo iniciar el prototipo ('+e+'). Usa un navegador actual (Chrome, Edge, Firefox o Safari 16.4+).'}})();
</script>
</body>
</html>
`
  fs.writeFileSync(salida, html)
  const kb = Math.round(html.length / 1024)
  console.log(`OK ${salida} · ${kb} KB · ${Object.keys(assets).length} recursos · ${faces.length} fuentes` + (kb > 1000 ? ' · ¡AVISO: supera 1 MB!' : ''))
})()
