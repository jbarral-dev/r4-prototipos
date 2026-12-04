// PENDIENTE-IT: no oficial. Sustituir cuando exista en la librería Vue.
// Reconstrucción desde Figma de **Banda** (Primitivos 1.2, component set 22546:8; leído el 2026-12-02). ANTES se llamaba R4Wrapper (Changelog SM-23967); Jon (2026-12-02) lo renombró a Banda y le quitó la prop `density`:
// ahora hay UN solo padding vertical (variable `banda/paddingBanda` = spacing/6 = 24 en todos los modos de Layout), arriba y abajo. Tampoco hay ya «primer Wrapper» con padding propio (no existe variable para ello en Figma).
// Figma: backgroundColor (none | grey | brandPrimary | brandSecondary | white; por defecto none), mediaQuery (en código lo resuelve el CSS) y un slot (Slot → Grid). Confluence todavía documenta R4Wrapper v1.2 (con density): sin actualizar.
// Props: backgroundColor y `layout` (12 | 8-4 | 6 | 4, por defecto 12). `layout` no aparece en el Figma de Banda, pero se mantiene (API de la v1.2 de Confluence, sin confirmar que siga): reparte las columnas de los hijos DIRECTOS.
// Anatomía: Banda (ancho completo, fondo y padding vertical) → Grid (se centra, limita su ancho máximo, aplica el padding horizontal y reparte en columnas). La Banda SIEMPRE lleva su Grid: ninguna pantalla debe añadir una propia.
// - mediaQuery (Figma) NO existe en código: lo resuelve el CSS por el ancho de la Template (tokens por modo).
// - El gap vertical de la Grid usa el mismo token que el padding vertical (--r4-banda-gap).
// - `layout`: '12' → cada hijo a ancho completo. '8-4' → impares a 8 (desde la 1) y pares a 4 (desde la 9); en tablet y mobile, apilados. '6' → 6 de 12 centrado (4–9) · tablet 6 de 8 (2–7) · mobile 4 de 4. '4' → 4 de 12 centrado (5–8) · tablet 6 de 8 · mobile 4 de 4.
// No se reconstruye: la rejilla de 12 columnas como referencia visual cuando no hay contenido (solo ayuda de diseño en Figma).
import { defineComponent } from '../../../vendor/vue.esm-browser.prod.js'

export default defineComponent({
  name: 'R4Banda',
  props: {
    backgroundColor: { type: String, default: 'none', validator: (v) => ['none', 'grey', 'brandPrimary', 'brandSecondary', 'white'].includes(v) },
    layout: { type: String, default: '12', validator: (v) => ['12', '8-4', '6', '4'].includes(v) },
  },
  template: `
    <div class="r4-banda" :class="'r4-banda--bg-' + backgroundColor">
      <div class="r4-grid r4-banda__grid" :class="'r4-banda__grid--' + layout"><slot /></div>
    </div>
  `,
})
