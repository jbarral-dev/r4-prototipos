// PENDIENTE-IT: no oficial. Sustituir cuando exista en la librería Vue.
// Reconstrucción de `_productButton` (privado de R4PageTitleProduct; Figma Específicos 1.0 «R4PageTitleProduct» 8158:3676, leído con use_figma el 2026-11-29): botón «Comprar» / «Vender» de la cabecera de producto.
// Ejes de Figma: action = buy | sell · interaction = default | hover | pressed | focused | disabled (los estados los resuelve el CSS; no son props).
// Props: action (buy | sell; por defecto buy), text (por defecto «Comprar» / «Vender»), size (large 40 | medium 32 con texto 16/24; extra: medium es el de la capa fija fixedProductTitleLayer, anchos 90/103), disabled. Siempre un <button> nativo; la acción va por @click.
// Sin documentación en Confluence (componente privado nuevo): la API es la mínima que dibuja Figma.
import { defineComponent, computed } from '../../../vendor/vue.esm-browser.prod.js'

export default defineComponent({
  name: '_ProductButton',
  props: {
    action: { type: String, default: 'buy', validator: (v) => ['buy', 'sell'].includes(v) },
    text: { type: String, default: undefined },
    size: { type: String, default: 'large', validator: (v) => ['large', 'medium'].includes(v) },
    disabled: { type: Boolean, default: false },
  },
  emits: ['click'],
  setup(props) { return { label: computed(() => props.text || (props.action === 'sell' ? 'Vender' : 'Comprar')) } },
  template: `
    <button type="button" class="r4-productbutton" :class="['r4-productbutton--' + action, 'r4-productbutton--' + size]" :disabled="disabled" @click="$emit('click', $event)">
      <span class="r4-productbutton__content"><span class="r4-productbutton__text">{{ label }}</span></span>
    </button>
  `,
})
