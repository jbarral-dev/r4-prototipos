// PENDIENTE-IT: no oficial. Sustituir cuando exista en la librería Vue.
// Reconstrucción desde Figma (era VUE en el catálogo; Changelog SM-20127). La página de Confluence (R4Chip, 3614408732) NO tiene tabla de API:
// se usan las props de Figma deducidas — label, size (medium | small), type (simple | dropdown | ghost), selected (= interaction=selected), disabled (= interaction=disabled),
// icon (= showIcon + icon) y badge (= showBadge + contador). Las demás interacciones (default / hover / focused / pressed) las resuelve el CSS.
// Semántica según la doc: <button> con aria-pressed (simple) y aria-disabled en disabled (tabindex -1).
// type=dropdown (antes `multiple`; chip desplegable): chevron ic-angle-down / ic-angle-up según `expanded` (extra: = el panel que abre está desplegado) y badge de contador (solo con `selected` y `badge`).
//   Como abre un panel, usa aria-expanded en lugar de aria-pressed (la propia doc lo señala como pendiente: «aria-pressed donde debería ser aria-expanded»); aria-haspopup / aria-controls
//   los pasa quien lo usa (atributos).
// `dismissable` (en Figma la variante se llama type=dismissible, leída en R4Chip 12719:162; NO está en la Confluence): chip eliminable con icono ic-times-circle a la derecha (20 en medium · 14 en small), siempre con el aspecto de seleccionada
// (fondo surface/subtle, trazo de 2 px border/inverse; pressed: surface/muted; disabled como el resto), padding 16 · 12 y gap 8 · 4; pulsar el chip emite `dismiss` (un solo elemento interactivo, sin aria-pressed). Extra: y `hideChevron`
// (type=dropdown sin chevron: así está la chip «Todos los filtros» en el Figma de las tablas, con icono + texto + badge).
// type=ghost (Figma 12719:162, 2026-12-01): un dropdown sin borde ni fondo; se usa siempre con dropdown (chevron). Solo existe sin seleccionar (`selected` no cambia su aspecto): hover surface/subtle, pressed surface/muted, focused con fondo surface/default y anillo de foco, disabled sin fondo.
// Reconstruido: type simple, dropdown y ghost, size small y medium, icono opcional (a la izquierda; 16 en medium y 14 en small, gap 8 y 4, color icon/subdued), chevron y badge.
import { defineComponent, computed } from '../../../vendor/vue.esm-browser.prod.js'
import Icon from '../../icons/_Icon.js'
import R4Badge from './R4Badge.js'

export default defineComponent({
  name: 'R4Chip',
  components: { Icon, R4Badge },
  props: {
    label: { type: String, required: true },
    icon: { type: String, default: undefined }, // = showIcon + icon de Figma (INSTANCE_SWAP): nombre del icono del registro; sin él no hay icono
    type: { type: String, default: 'simple', validator: (v) => ['simple', 'dropdown', 'ghost'].includes(v) },
    size: { type: String, default: 'medium', validator: (v) => ['medium', 'small'].includes(v) },
    selected: { type: Boolean, default: false },
    expanded: { type: Boolean, default: false }, // extra (solo dropdown y ghost): el panel que abre está desplegado → chevron hacia arriba y aria-expanded
    badge: { type: [String, Number], default: undefined }, // contador del badge (solo dropdown + selected)
    badgeAriaLabel: { type: String, default: undefined },
    disabled: { type: Boolean, default: false },
    dismissable: { type: Boolean, default: false },
    hideChevron: { type: Boolean, default: false },
  },
  emits: ['click', 'dismiss'],
  setup(props, { emit }) {
    const multiple = computed(() => props.type === 'dropdown' || props.type === 'ghost') // con chevron
    const showBadge = computed(() => multiple.value && props.selected && props.badge !== undefined && props.badge !== null && props.badge !== '')
    const onClick = (e) => { emit('click', e); if (props.dismissable) emit('dismiss', e) }
    return { multiple, showBadge, onClick }
  },
  template: `
    <button type="button" class="r4-chip" :class="['r4-chip--' + size, { 'r4-chip--dropdown': multiple, 'r4-chip--ghost': type === 'ghost', 'r4-chip--dismissable': dismissable, 'r4-chip--no-chevron': multiple && hideChevron, 'is-selected': selected }]"
            :aria-label="dismissable ? 'Quitar filtro ' + label : undefined" :aria-pressed="multiple || dismissable ? undefined : (selected ? 'true' : 'false')" :aria-expanded="multiple ? (expanded ? 'true' : 'false') : undefined"
            :aria-disabled="disabled ? 'true' : undefined" :tabindex="disabled ? -1 : undefined" @click="!disabled && onClick($event)">
      <template v-if="multiple">
        <span class="r4-chip__left">
          <Icon v-if="icon" class="r4-chip__icon" :name="icon" />
          <span class="r4-chip__label">{{ label }}</span>
          <R4Badge v-if="showBadge" :label="badge" :outline="false" :aria-label="badgeAriaLabel" />
        </span>
        <Icon v-if="!hideChevron" class="r4-chip__chevron" :name="expanded ? 'ic-angle-up' : 'ic-angle-down'" />
      </template>
      <template v-else>
        <Icon v-if="icon" class="r4-chip__icon" :name="icon" />
        <span class="r4-chip__label">{{ label }}</span>
        <Icon v-if="dismissable" class="r4-chip__dismiss" name="ic-times-circle" />
      </template>
    </button>
  `,
})
