// PENDIENTE-IT: no oficial. Sustituir cuando exista en la librería Vue.
// Reconstrucción desde Figma (era VUE en el catálogo; Primitivos 1.2, R4Result 423:364: Device Desktop | Mobile × Variant Success | Info | Warning | Error). API = Confluence R4Result (2798780423): status (success | info | warning | error), title, text y CTA.
// Anatomía (Figma): icono de 64 (gap 24) → título (R4Title, heading/m, centrado) → texto (body/l en desktop, body/m en mobile; text/subdued, centrado) → botón. Padding superior 24. Ancho 480 desktop / 366 mobile: aquí ocupa el ancho de su contenedor (lo fija la Banda).
// Iconos (Figma): check-circle · info-circle · exclamation-triangle · xmark-circle (64), coloreados con el token feedback/<status>/icon (la doc da hex: #2A841A, #3C83CA, #D88C1D, #FF4D4F).
// Device (Desktop/Mobile) no es prop: el CSS cambia el tamaño del texto por el ancho del contenedor `r4page`.
// EXTRAS sobre la API (a validar con IT): slot por defecto = acciones (Páginas de Procesos: «sus propios botones de salida», más de uno), y `titleTag` (h1 por defecto: en una página de proceso el resultado es el título de la página). `cta` (string) pinta un único R4Button primario y emite `cta`.
// Accesibilidad (la doc no la detalla): el icono es decorativo (aria-hidden); role="status" con aria-live="polite" en el contenedor del texto para anunciar el resultado.
import { defineComponent } from '../../../vendor/vue.esm-browser.prod.js'
import Icon from '../../icons/_Icon.js'
import R4Button from './R4Button.js'

const ICONOS = { success: 'check-circle', info: 'info-circle-64', warning: 'exclamation-triangle', error: 'xmark-circle' }

export default defineComponent({
  name: 'R4Result',
  components: { Icon, R4Button },
  props: {
    status: { type: String, required: true, validator: (v) => Object.keys(ICONOS).includes(v) },
    title: { type: String, required: true },
    text: { type: String, required: true },
    cta: { type: String, default: undefined },
    titleTag: { type: String, default: 'h1', validator: (v) => ['h1', 'h2', 'h3'].includes(v) },
  },
  emits: ['cta'],
  setup() { return { ICONOS } },
  template: `
    <div class="r4-result" :class="'r4-result--' + status">
      <Icon class="r4-result__icon" :name="ICONOS[status]" />
      <div class="r4-result__texts" role="status" aria-live="polite">
        <component :is="titleTag" class="r4-result__title">{{ title }}</component>
        <p class="r4-result__text">{{ text }}</p>
      </div>
      <div v-if="cta || $slots.default" class="r4-result__actions">
        <R4Button v-if="cta" :text="cta" width="full-width" @click="$emit('cta')" />
        <slot />
      </div>
    </div>
  `,
})
