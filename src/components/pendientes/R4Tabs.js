// PENDIENTE-IT: no oficial. Sustituir cuando exista en la librería Vue.
// Reconstrucción desde Figma (era VUE en el catálogo; Changelog SM-24288: eje `layout`, slot en vez de showItem1–8, minWidth 90).
// API = "API componente" de Confluence (R4Tabs, 3507912853): tabs ({ label, icon?, disabled? }[], 2–8), activeTab (índice, por defecto 0),
// type (divider | title), layout (scrollable | fixed), evento `change` (índice) — en Vue el callback onChange es el evento.
// Extras mínimos para enlazar los tabpanel (la doc exige aria-controls/aria-labelledby): cada tab puede traer `id` y `panelId` (si no, se generan).
// Accesibilidad según la doc: role=tablist / tab (aria-selected) / tabpanel (lo pone la pantalla); roving tabindex, ←/→, Home/End, activación automática.
// tabItem (hijo privado, antes _TabItem) va dentro de este archivo; Figma 2026-12-02: alto 36 y padding 4/12/8; nuevo subcomponente `tabDropdown` sin reconstruir. Estados leídos en Figma (12 variantes): default · hover · focused × active/inactive × divider/title.
// tabItemDropdown (Figma 30271:145, 2026-12-02; reconstruido): un tab con `dropdown: true` (+ `expanded` opcional, controlado por la pantalla) NO se selecciona: es el disparador de un menú (R4Popover en desktop / R4Sheet bottom en mobile; el overlay NO es de este componente).
//   Es un <button aria-expanded> (el tab entero es el interactivo; el chevron angle-down/angle-up es decorativo). Evento `dropdown` ({ index, expanded } = el estado al que se pide pasar). Abierto: texto text/default, sin negrita y sin indicador, para no desplazar el ancho. Las flechas ←/→ y Home/End saltan los dropdown (se llega a ellos con Tab).
//   Nota ARIA: la doc de Figma lo define como button dentro del tablist (sin role=tab, porque no se selecciona).
// Reconstruido: type divider y title, layout scrollable y fixed. El icono por pestaña (showIcon) se admite si el nombre está en el registro de iconos.
import { defineComponent, ref, nextTick } from '../../../vendor/vue.esm-browser.prod.js'
import Icon from '../../icons/_Icon.js'
import dragScroll from '../../directives/dragScroll.js'

let uid = 0

export default defineComponent({
  name: 'R4Tabs',
  components: { Icon },
  directives: { dragScroll },
  props: {
    tabs: { type: Array, required: true },
    activeTab: { type: Number, default: 0 },
    type: { type: String, default: 'divider', validator: (v) => ['divider', 'title'].includes(v) },
    layout: { type: String, default: 'scrollable', validator: (v) => ['scrollable', 'fixed'].includes(v) },
    ariaLabel: { type: String, default: undefined },
  },
  emits: ['change', 'dropdown'],
  setup(props, { emit }) {
    const base = `r4-tabs-${++uid}`
    const tabId = (i) => props.tabs[i].id || `${base}-tab-${i}`
    const panelId = (i) => props.tabs[i].panelId || `${base}-panel-${i}`
    const list = ref(null)
    const select = (i) => { if (!props.tabs[i].disabled && !props.tabs[i].dropdown && i !== props.activeTab) emit('change', i) }
    const toggleDropdown = (i) => emit('dropdown', { index: i, expanded: !props.tabs[i].expanded })
    const siguiente = (desde, paso) => { const n = props.tabs.length; for (let k = 1; k <= n; k++) { const j = (desde + paso * k + n * n) % n; if (!props.tabs[j].dropdown) return j } return desde }
    const focusTab = async (i) => { await nextTick(); list.value?.querySelectorAll('.r4-tabs__item')[i]?.focus() }
    const onKeydown = (e) => {
      const n = props.tabs.length
      let next = null
      if (e.key === 'ArrowRight') next = siguiente(props.activeTab, 1)
      else if (e.key === 'ArrowLeft') next = siguiente(props.activeTab, -1)
      else if (e.key === 'Home') next = props.tabs[0].dropdown ? siguiente(0, 1) : 0
      else if (e.key === 'End') next = props.tabs[n - 1].dropdown ? siguiente(n - 1, -1) : n - 1
      if (next === null) return
      e.preventDefault()
      select(next)
      focusTab(next)
    }
    return { list, tabId, panelId, select, toggleDropdown, onKeydown }
  },
  template: `
    <div class="r4-tabs" :class="['r4-tabs--' + type, 'r4-tabs--' + layout]">
      <div ref="list" v-drag-scroll class="r4-tabs__list" role="tablist" :aria-label="ariaLabel" @keydown="onKeydown">
        <template v-for="(t, i) in tabs" :key="i">
          <button v-if="t.dropdown" type="button" class="r4-tabs__item r4-tabs__item--dropdown" :class="{ 'is-expanded': t.expanded }" :id="tabId(i)"
                  :aria-expanded="t.expanded ? 'true' : 'false'" :disabled="t.disabled" @click="toggleDropdown(i)">
            <Icon v-if="t.icon" :name="t.icon" />
            <span class="r4-tabs__label">{{ t.label }}</span>
            <Icon class="r4-tabs__chevron" :name="t.expanded ? 'ic-angle-up' : 'ic-angle-down'" />
          </button>
          <button v-else type="button" role="tab" class="r4-tabs__item" :class="{ 'is-active': i === activeTab }"
                  :id="tabId(i)" :aria-selected="i === activeTab ? 'true' : 'false'" :aria-controls="panelId(i)"
                  :tabindex="i === (activeTab >= 0 ? activeTab : tabs.findIndex((x) => !x.dropdown)) ? 0 : -1" :disabled="t.disabled" @click="select(i)">
            <Icon v-if="t.icon" :name="t.icon" />
            <span class="r4-tabs__label">{{ t.label }}</span>
          </button>
        </template>
      </div>
    </div>
  `,
})
