// PENDIENTE-IT: no oficial. Sustituir cuando exista en la librería Vue.
// Reconstrucción desde Figma (era VUE en el catálogo; Changelog SM-16547). API = "API componente" de Confluence (R4Tag, 2831843570):
// text (obligatorio), color (red | blue | green | amber | neutralDark | neutralLight; por defecto red), size (small | medium; por defecto small),
// bordered (boolean), icon (nombre del icono). <span> inline, icono decorativo (aria-hidden), sin interacción.
// Reconstruido: color neutralDark, neutralLight y blue (blue leído solo en small; con bordered=true el borde, interior, es feedback/info/border: ficha CAIFE), amber (small, bordered: tagSeleccion50 de R4PageTitleProduct,
// Figma Específicos 1.0 8158:3676; el fondo es feedback/warning/bg), green y red (sin borde: letra de recomendación de _priceR4). NO reconstruido (no leído): bordered con green, red o neutral; si se piden se avisa por consola.
import { defineComponent } from '../../../vendor/vue.esm-browser.prod.js'
import Icon from '../../icons/_Icon.js'

export default defineComponent({
  name: 'R4Tag',
  components: { Icon },
  props: {
    text: { type: String, required: true },
    color: { type: String, default: 'red', validator: (v) => ['red', 'blue', 'green', 'amber', 'neutralDark', 'neutralLight'].includes(v) },
    size: { type: String, default: 'small', validator: (v) => ['small', 'medium'].includes(v) },
    bordered: { type: Boolean, default: false },
    icon: { type: String, default: undefined },
  },
  setup(props) {
    if (!['neutralDark', 'neutralLight', 'blue', 'amber', 'green', 'red'].includes(props.color) || (props.bordered && !['blue', 'amber'].includes(props.color))) {
      console.warn('R4Tag: solo están reconstruidos color neutralDark, neutralLight, green y red (sin borde) y blue y amber (también con borde)')
    }
  },
  template: `
    <span class="r4-tag" :class="['r4-tag--' + size, 'r4-tag--' + color, { 'r4-tag--bordered': bordered }]">
      <Icon v-if="icon" :name="icon" />
      <span class="r4-tag__text">{{ text }}</span>
    </span>
  `,
})
