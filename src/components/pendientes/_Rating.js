// PENDIENTE-IT: no oficial. Sustituir cuando exista en la librería Vue.
// Reconstrucción de _Rating (privado de R4TableCell › Type=Rating; Figma Primitivos 1.2, componente `_Rating`, leído con use_figma).
// Props: rating (1-5; Figma solo tiene variantes 1 a 5), `outline` (extra, falso por defecto) y `size` (small 12 px, por defecto | medium 16 px; solo con outline: Figma `_Rating rating=4, size=medium` en el Resumen de fondos y planes, leído el 2026-12-01: 5 estrellas de 16 con gap 1).
//   · Por defecto (R4Table, Figma `_Rating` 12959:4612, actualizado 2026-12-09): SIEMPRE 5 estrellas de 16 px, gap 2, color icon/subdued: `rating` llenas y el resto en contorno (1/5 = 1 llena + 4 contorno). Sin rating (0) no pinta nada.
//   · outline (R4PageTitleProduct, `morningstarRating`; Figma Específicos 1.0 `_Rating` 10232:7430, diseño nuevo, 2026-11-29): SIEMPRE 5 estrellas de 12 px con gap 1: `rating` llenas y las
//     restantes en contorno (p. ej. 3 de 5 = 3 llenas y las 2 últimas outline). Icono exportado de Figma (rating-star-filled / rating-star-outline).
import { defineComponent, computed } from '../../../vendor/vue.esm-browser.prod.js'
import Icon from '../../icons/_Icon.js'

export default defineComponent({
  name: 'R4Rating',
  components: { Icon },
  props: { rating: { type: Number, default: 0 }, outline: { type: Boolean, default: false }, size: { type: String, default: 'small', validator: (v) => ['small', 'medium'].includes(v) } },
  setup(props) { return { stars: computed(() => Array.from({ length: 5 }, (_, i) => i < props.rating)) } },
  template: `
    <span v-if="outline && rating > 0" class="r4-rating r4-rating--outline" :class="'r4-rating--' + size" role="img" :aria-label="rating + ' de 5 estrellas'"><Icon v-for="(on, i) in stars" :key="i" :name="on ? 'rating-star-filled' : 'rating-star-outline'" /></span>
    <span v-else-if="rating > 0" class="r4-rating" role="img" :aria-label="rating + ' de 5 estrellas'"><Icon v-for="(on, i) in stars" :key="i" :name="on ? 'star-filled' : 'star-outline'" /></span>
  `,
})
