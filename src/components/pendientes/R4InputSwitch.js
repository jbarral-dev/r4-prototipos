// PENDIENTE-IT: no oficial. Sustituir cuando exista en la librería Vue.
// Reconstrucción de R4InputSwitch (Figma Primitivos 1.2, 7064:4231; Confluence R4InputSwitch 2820997140, leída el 2026-12-10). Wrapper de `_Switch`: label de grupo (`_Input Label`: body/m bold, padding 4 0),
// fila con el switch (64 × 32, padding vertical 8) y la descripción lateral (R4Text, gap 8) y caption (`_Input Caption`) debajo.
// API (tabla «API componente» de Confluence): label, description, caption, checked (false), disabled (false), showText (false). Evento: update:checked (extra, el de `_Switch`).
// Accesibilidad (Confluence): `<input type="checkbox" role="switch">` con el label asociado por for/id; la descripción y el caption se enlazan con `aria-describedby`; clic en la descripción alterna; Tab / Espacio.
// NO reconstruido: el indicador «(opcional)» del label ni el estado `Dissable` de la descripción/caption (el `disabled` lo pinta `_Switch`).
import { defineComponent, computed } from '../../../vendor/vue.esm-browser.prod.js'
import R4Switch from './_Switch.js'
import R4Text from './R4Text.js'

let uid = 0
export default defineComponent({
  name: 'R4InputSwitch',
  components: { R4Switch, R4Text },
  props: {
    label: { type: String, default: undefined },
    description: { type: String, default: undefined },
    caption: { type: String, default: undefined },
    checked: { type: Boolean, default: false },
    disabled: { type: Boolean, default: false },
    showText: { type: Boolean, default: false },
  },
  emits: ['update:checked'],
  setup(props) {
    const id = `r4-input-switch-${++uid}`
    const describedby = computed(() => [props.description ? id + '-desc' : null, props.caption ? id + '-caption' : null].filter(Boolean).join(' ') || undefined)
    return { id, describedby }
  },
  template: `
    <div class="r4-input-switch">
      <label v-if="label" class="r4-input-switch__label" :for="id">{{ label }}</label>
      <div class="r4-input-switch__row">
        <R4Switch :input-id="id" :checked="checked" :disabled="disabled" :show-text="showText" :aria-describedby="describedby" @update:checked="$emit('update:checked', $event)" />
        <label v-if="description" :id="id + '-desc'" class="r4-input-switch__description" :for="id"><R4Text size="medium" :text="description" /></label>
      </div>
      <p v-if="caption" :id="id + '-caption'" class="r4-input-switch__caption">{{ caption }}</p>
    </div>
  `,
})
