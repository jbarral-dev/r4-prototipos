// Comprueba un HTML generado: lo abre como archivo local SIN red y cuenta errores, imágenes rotas, fuentes y filas de tabla.
// Uso: NODE_PATH=$(npm root -g) node verificar.js <archivo.html> [parámetros de URL, p. ej. ?escenario=fondos ...]
const { chromium } = require('playwright'); const path = require('path')
const [, , file, ...qs] = process.argv
;(async () => {
  const b = await chromium.launch(); const ctx = await b.newContext({ viewport: { width: 1512, height: 900 }, offline: true }); const p = await ctx.newPage(); const errs = []
  p.on('pageerror', (e) => errs.push('pageerror: ' + e.message)); p.on('console', (m) => m.type() === 'error' && errs.push('console: ' + m.text())); p.on('requestfailed', (r) => errs.push('requestfailed: ' + r.url().slice(0, 90)))
  for (const q of qs.length ? qs : ['']) {
    await p.goto('file://' + path.resolve(file) + q); await p.waitForTimeout(1200)
    const r = await p.evaluate(async () => { await document.fonts.ready; const im = [...document.images]; return { title: document.title, filas: document.querySelectorAll('tbody tr').length, imgs: im.length, rotas: im.filter((i) => !(i.complete && i.naturalWidth > 0)).length, fuentes: [...document.fonts].filter((f) => f.status === 'loaded').length, texto: document.body.innerText.slice(0, 60) } })
    console.log(q || '(sin parámetros)', JSON.stringify(r))
  }
  await p.screenshot({ path: path.resolve(file).replace(/\.html$/, '.png') }); console.log(errs.length ? 'ERRORES:\n' + errs.join('\n') : 'sin errores')
  await b.close()
})()
