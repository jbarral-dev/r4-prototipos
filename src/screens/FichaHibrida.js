// Pantalla: «Ficha híbrida» (Jon, 2026-12-03). Primera iteración del troceo del rediseño de la ficha: el R4PageTitleProduct nuevo + R4Tabs y, debajo, el contenido de la ficha ACTUAL de r4.com, que NO se monta en código
// sino que se muestra como captura (src/assets/ficha-actual-accion.webp, la misma imagen que usa el Figma). Figma «Proyectos - Fichas de Productos» (anbsZ1mpaxogwUM7dzbcPn): desktop cl-ficha-accion--dk (3898:18112),
// popover de productos relacionados popoverRelatedProducts (3898:18862). No hay diseño de mobile ni de tablet: se deriva de la Ficha de acción - B (mismo reparto de bandas, caja de riesgo sobre el título en ≤ 1023).
// Composición (como FichaAccion con titleDesign="b"): TemplateDetail header-sticky="main" surface="default", R4Banda [riesgo, solo ≤ 1023] · [R4PageTitleProduct] · [R4Tabs] · [captura de la ficha actual].
// Captura: dos imágenes ya recortadas en Figma (`left 1` 3936:30608, 660×993, y `right 1` 3936:30610, 660×953; Jon, 2026-12-03), una por columna, a ancho completo de la columna. Encima de la derecha va la _RiskBox real (6 / 6, a 16 px del borde izquierdo y 20 px de la captura).
// R4Tabs (Figma: Resumen, Fundamentales, Comparador, Análisis R4, Análisis Técnico, Gráfico, Gráfico avanzado + tabItemDropdown «Productos relacionados», que Jon pasa a la PRIMERA posición el 2026-12-03): el dropdown no se selecciona; abre un R4Popover (≥ 1024; Figma: width default, R4NavigationItems
// solo con título y flecha) o un R4Sheet bottom (< 1024). Muestra TODOS los productos relacionados salvo el de la ficha en la que estás; al elegir uno se navega a su ficha (misma pantalla con ?tipo=…; la acción es el valor por defecto).
// Datos de ejemplo: los de FichaAccion (src/data/ficha-accion.js y ficha-tipos.js). El warrant no está en Figma: su cabecera es una derivada (inventada) de la opción.
import { defineComponent, ref, computed, watchEffect, nextTick, onMounted, onBeforeUnmount } from '../../vendor/vue.esm-browser.prod.js'
import TemplateDetail from '../templates/TemplateDetail.js'
import Menu from '../components/pendientes/Menu.js'
import FixedProductTitle from '../components/pendientes/FixedProductTitle.js'
import R4Banda from '../components/pendientes/R4Banda.js'
import _RiskBox from '../components/pendientes/_RiskBox.js'
import R4RiskBox from '../components/pendientes/R4RiskBox.js'
import R4PageTitleProduct from '../components/pendientes/R4PageTitleProduct.js'
import R4Tabs from '../components/pendientes/R4Tabs.js'
import R4Sheet from '../components/pendientes/R4Sheet.js'
import R4Popover from '../components/pendientes/R4Popover.js'
import R4NavigationItems from '../components/pendientes/R4NavigationItems.js'
import R4ButtonDock from '../components/pendientes/R4ButtonDock.js'
import _ProductButton from '../components/pendientes/_ProductButton.js'
import _ProductActionsMenu from '../components/pendientes/_ProductActionsMenu.js'
import { accion } from '../data/ficha-accion.js'
import { TIPOS_PRODUCTO, tipoPorId } from '../data/ficha-tipos.js'
import VentanaContratacion from '../components/prototipo/VentanaContratacion.js'
import Facilitador, { valoresPorDefecto } from '../components/prototipo/Facilitador.js'

const CAPTURA_IZQ = new URL('../assets/ficha-actual-accion-izq.webp', import.meta.url).href
const CAPTURA_DER = new URL('../assets/ficha-actual-accion-der.webp', import.meta.url).href

// Productos relacionados con la acción (los que salen en el popover): { id del tipo, nombre en plural para el menú }. La acción lleva su nombre en singular.
const RELACIONADOS = [
  { id: 'accion', label: 'Acción' }, { id: 'cfd', label: 'CFDs' }, { id: 'futuro', label: 'Futuros' }, { id: 'opcion', label: 'Opciones' }, { id: 'warrant', label: 'Warrants' },
]
// Cabecera del warrant (inventada: no está en Figma), derivada de la opción
const opcion = tipoPorId('opcion').producto
const WARRANT = { id: 'warrant', label: 'Warrant', producto: { ...opcion, productName: 'Warrant Call IBERDROLA', meta1: '22€', meta2: 'Mar 2027', market: { name: 'BME' }, price: '0,48', variation: 1.05,
  breadcrumbs: [{ label: 'Invertir', href: '#' }, { label: 'Derivados', href: '#' }, { label: 'Warrants', href: '#' }, { label: 'Warrant Call IBERDROLA' }] } }
const TIPOS = [...TIPOS_PRODUCTO.filter((t) => RELACIONADOS.some((r) => r.id === t.id)), WARRANT]
const tipoDe = (id) => TIPOS.find((t) => t.id === id) || TIPOS[0]

const FACILITADOR = [
  { label: 'Tipo de usuario', controls: [{ id: 'usuario', type: 'radio', options: [{ value: 'logado', label: 'Cliente logado', default: true }, { value: 'potencial', label: 'Potencial' }, { value: 'sinLogar', label: 'Cliente sin logar' }] }] },
  { label: 'Mercado', controls: [{ id: 'mercado', type: 'radio', options: [{ value: 'open', label: 'Mercado abierto', default: true }, { value: 'closed', label: 'Mercado cerrado' }, { value: 'noMarket', label: 'Sin mercado' }] }] },
  { label: 'Producto (ficha en la que estás)', controls: [{ id: 'tipo', type: 'select', label: 'Producto', options: TIPOS.map((t) => ({ value: t.id, label: t.label, default: t.id === 'accion' })) }] },
]

// Pestañas del Figma. El contenido de debajo es la captura de la ficha actual (se ve solo con «Resumen»; el resto, de momento, no tiene contenido).
const TABS = ['Resumen', 'Fundamentales', 'Comparador', 'Análisis R4', 'Análisis Técnico', 'Gráfico', 'Gráfico avanzado']
const DROPDOWN = { label: 'Productos relacionados', dropdown: true }

export default defineComponent({
  name: 'FichaHibrida',
  components: {
    Facilitador, VentanaContratacion, TemplateDetail, Menu, FixedProductTitle, R4Banda, RiskBox: _RiskBox, R4RiskBox, R4PageTitleProduct, R4Tabs, R4Sheet, R4Popover, R4NavigationItems,
    R4ButtonDock, ProductButton: _ProductButton, ProductActionsMenu: _ProductActionsMenu,
  },
  setup() {
    const caso = ref(valoresPorDefecto(FACILITADOR))
    const tipoActual = computed(() => tipoDe(caso.value.tipo))
    const esAccion = computed(() => tipoActual.value.id === 'accion')
    const producto = computed(() => tipoActual.value.producto || accion.producto)
    // Caja de riesgo: la acción lleva _RiskBox (6 / 6, Figma); el resto de tipos con fila «Riesgo», R4RiskBox (escala 1-7); sin fila «Riesgo» no se pinta
    const riesgo = computed(() => (esAccion.value ? accion.riesgo : tipoActual.value.riesgo || null))
    const titulo = computed(() => {
      const { ctaText, ...resto } = producto.value
      const estado = caso.value.mercado !== 'open' ? caso.value.mercado : undefined
      return { ...resto, design: 'b', ...(estado ? { marketState: estado, updatedDate: resto.updatedDate || '27 ene 2026' } : {}) }
    })
    watchEffect(() => { document.title = `${producto.value.productName} · Ficha híbrida · Renta 4` })

    const titleVisible = ref(true)
    const contratacionOpen = ref(false)
    const actionsSheetOpen = ref(false)
    const contratar = () => { contratacionOpen.value = true }
    const actionItems = computed(() => producto.value.secondaryActions.map((a) => ({ title: a.label, icon: a.icon, showLink: a.showLink, showLine: false, linkHref: '#' })))

    // Tabs (Jon, 2026-12-03): el tabItemDropdown «Productos relacionados» va el PRIMERO; «Resumen» (índice 1) es la tab activa y la única con contenido
    const tab = ref(1)
    const popover = ref(null) // { top, left } del popover (desktop), relativo a la barra de tabs
    const sheetOpen = ref(false)
    const relacionadosOpen = computed(() => !!popover.value || sheetOpen.value)
    const tabs = computed(() => [{ id: 'hib-tab-0', ...DROPDOWN, expanded: relacionadosOpen.value }, ...TABS.map((label, i) => ({ id: `hib-tab-${i + 1}`, panelId: 'hib-panel', label }))])

    // Productos relacionados: todos menos el de esta ficha. Al elegir uno se navega a su ficha, conservando el resto de parámetros de la URL (el Facilitador, ?f=0…); la acción es la ficha por defecto
    const urlDe = (id) => {
      const q = new URLSearchParams(location.search)
      if (id === 'accion') q.delete('tipo'); else q.set('tipo', id)
      return location.pathname + (q.toString() ? '?' + q : '')
    }
    const relacionados = computed(() => RELACIONADOS.filter((r) => r.id !== tipoActual.value.id).map((r) => ({ title: r.label, id: r.id, showLine: false, linkHref: urlDe(r.id) })))
    const irAProducto = (it, e) => { e.preventDefault(); location.href = urlDe(it.id) }
    const cerrar = () => { popover.value = null; sheetOpen.value = false }
    const onDropdown = async ({ expanded }) => {
      if (!expanded) { cerrar(); return }
      const tabsEl = document.querySelector('.hib__tabs')
      const btn = document.getElementById('hib-tab-0')
      if (tabsEl && btn) { const b = btn.getBoundingClientRect(); const s = tabsEl.getBoundingClientRect(); popover.value = { top: b.bottom - s.top + 8, left: Math.max(0, Math.min(b.left - s.left, s.width - 240)) } }
      sheetOpen.value = true
      await nextTick()
      // El CSS decide cuál se ve (popover en ≥ 1024, bottom sheet por debajo): se descarta el que quede oculto
      const sheet = document.querySelector('.hib__sheet--related')
      if (sheet && getComputedStyle(sheet).display === 'none') sheetOpen.value = false
      else popover.value = null
      if (popover.value === null && !sheetOpen.value) return
    }
    const onDocClick = (e) => { if (popover.value && !e.target.closest('.hib__popover, .r4-tabs__item--dropdown')) popover.value = null }
    const onKey = (e) => { if (e.key === 'Escape') popover.value = null }
    onMounted(() => { document.addEventListener('click', onDocClick); document.addEventListener('keydown', onKey) })
    onBeforeUnmount(() => { document.removeEventListener('click', onDocClick); document.removeEventListener('keydown', onKey) })

    return { caso, FACILITADOR, producto, titulo, riesgo, esAccion, titleVisible, contratacionOpen, contratar, actionsSheetOpen, actionItems, tab, tabs, popover, sheetOpen, relacionados, irAProducto, onDropdown, cerrar, CAPTURA_IZQ, CAPTURA_DER }
  },
  template: `
    <TemplateDetail header-sticky="main" surface="default">
      <template #header>
        <Menu type="default" :client="caso.usuario" />
      </template>
      <template #header-extra>
        <FixedProductTitle :visible="!titleVisible" :product-name="producto.productName" :logo-u-r-l="producto.logoURL" :price="producto.price" :currency="producto.currency" :variation="producto.variation" :variation-unit="producto.variationUnit" :market="producto.market" :actions="producto.showActions !== false" @cta="contratar" />
      </template>

      <R4Banda layout="12" class="ficha__w0">
        <RiskBox v-if="riesgo && esAccion" v-bind="riesgo" /><R4RiskBox v-else-if="riesgo" v-bind="riesgo" />
      </R4Banda>

      <R4Banda layout="12" class="ficha__w1">
        <R4PageTitleProduct v-bind="titulo" @visible-change="titleVisible = $event" @cta="contratar" />
      </R4Banda>

      <R4Banda layout="12" class="ficha__w2">
        <div class="hib__tabs">
          <R4Tabs :tabs="tabs" :active-tab="tab" type="divider" layout="scrollable" aria-label="Secciones del producto" @change="tab = $event" @dropdown="onDropdown" />
          <div v-if="popover" class="hib__popover" role="dialog" aria-label="Productos relacionados" :style="{ top: popover.top + 'px', left: popover.left + 'px' }">
            <R4Popover width="default">
              <R4NavigationItems size="medium" density="narrow" :icon-is-boxed="false" :items="relacionados" aria-label="Productos relacionados" @select="irAProducto" />
            </R4Popover>
          </div>
        </div>
      </R4Banda>

      <R4Banda id="hib-panel" layout="12" class="ficha__w3" role="tabpanel" :aria-labelledby="'hib-tab-' + tab">
        <div v-if="tab === 1" class="hib__actual">
          <div class="hib__captura hib__captura--left" role="img" aria-label="Ficha actual de r4.com: gráfico, rangos y datos de cotización (captura de ejemplo)"><img :src="CAPTURA_IZQ" alt="" /></div>
          <div class="hib__right">
            <RiskBox v-if="riesgo && esAccion" class="ficha__riskbox-inline hib__riesgo" v-bind="riesgo" /><R4RiskBox v-else-if="riesgo" class="ficha__riskbox-inline hib__riesgo" v-bind="riesgo" />
            <div class="hib__captura hib__captura--right" role="img" aria-label="Ficha actual de r4.com: rentabilidades, recomendaciones y dividendos (captura de ejemplo)"><img :src="CAPTURA_DER" alt="" /></div>
          </div>
        </div>
        <p v-else class="ficha__placeholder">Contenido de «{{ tabs[tab].label }}» no incluido en el prototipo.</p>
      </R4Banda>

      <template #dock>
        <R4ButtonDock v-if="producto.showActions !== false">
          <ProductActionsMenu :actions="producto.secondaryActions" as-sheet @open="actionsSheetOpen = true" />
          <ProductButton action="sell" @click="contratar" />
          <ProductButton action="buy" @click="contratar" />
        </R4ButtonDock>
      </template>

      <template #overlay>
        <VentanaContratacion :open="contratacionOpen" @close="contratacionOpen = false" />
        <Facilitador v-model:values="caso" :groups="FACILITADOR" />
        <R4Sheet class="ficha__sheet hib__sheet--related" position="bottom" title="Productos relacionados" :open="sheetOpen" @close="sheetOpen = false">
          <R4NavigationItems size="medium" density="narrow" :icon-is-boxed="false" :items="relacionados" aria-label="Productos relacionados" @select="irAProducto" />
        </R4Sheet>
        <R4Sheet class="ficha__sheet ficha__sheet--actions" position="bottom" title="Más acciones" :open="actionsSheetOpen" @close="actionsSheetOpen = false">
          <R4NavigationItems size="medium" density="narrow" :icon-is-boxed="false" :items="actionItems" aria-label="Más acciones" @select="actionsSheetOpen = false" />
        </R4Sheet>
      </template>
    </TemplateDetail>
  `,
})
