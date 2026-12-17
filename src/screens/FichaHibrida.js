// Pantalla: «Ficha híbrida» (Jon, 2026-12-03). Primera iteración del troceo del rediseño de la ficha: el R4PageTitleProduct nuevo + R4Tabs y, debajo, el contenido de la ficha ACTUAL de r4.com, que NO se monta en código
// sino que se pega como imagen (src/assets/fichas-hibridas/*.webp, exportadas del Figma tal cual). Figma «Proyectos - Fichas de Productos» (anbsZ1mpaxogwUM7dzbcPn), sección «Accion y Derivados (Desktop)» (3925:30515):
//   cl-ficha-accion--dk 3898:18112 · cl-ficha-cfd--dk 3909:28977 · cl-ficha-futuro--dk 3909:29448 · cl-listado-opciones--dk 3909:30033 (hoy, un panel de la ficha de acción) · cl-ficha-opcion--dk 3949:33143 · cl-listado-warrants--dk 3948:32277
//   y los popovers popoverRelatedProducts (3898:18862, 3909:29401, 3909:29986), popoverVencimiento (3909:29909) y popoverContract (3909:29862).
// No hay diseño de mobile ni de tablet: se deriva de la Ficha de acción - B (mismo reparto de bandas, caja de riesgo sobre el título en ≤ 1023, imágenes apiladas).
// Composición (como FichaAccion con titleDesign="b"): TemplateDetail header-sticky="main" surface="default", R4Banda [riesgo, solo ≤ 1023] · [R4PageTitleProduct] · [R4Tabs] · [imágenes de la ficha actual].
// Cada ficha es una entrada de FICHAS (cabecera, tabs, imágenes y caja de riesgo). La caja de riesgo es SIEMPRE un componente (nunca parte de la imagen): _RiskBox «6 / 6» en la acción y R4RiskBox (escala 1-7, 7 / 7) en los derivados;
//   los listados de opciones y warrants (paneles de la acción) no llevan una propia (su escala pequeña va dentro de la imagen, como en Figma).
// R4Tabs. ACCIÓN (Jon, 2026-12-03, petición de dirección; Jon no está de acuerdo): sin «Productos relacionados»; antes de «Resumen» van los derivados como tabs normales (en mobile, dentro del dropdown «Derivados»; Jon, 2026-12-17): CFD → ficha de CFD · Futuros → ficha de un futuro ·
//   Opciones / Warrants → su listado se carga bajo las tabs SIN salir de la ficha de la acción (hash #opciones / #warrants); al elegir una opción se va a la ficha de opción; los warrants abren en producción un proceso de BNP Paribas (NO se construye).
// DERIVADOS (CFD, futuro, opción; Jon, 2026-12-04): sin dropdown «Productos relacionados»; primero tabs «Acción» y los demás derivados (salvo el de la ficha), luego los tabItemDropdown de variantes y el resto de tabs de la ficha.
//   Navegar = cargar la misma pantalla con ?tipo=… (la acción es el valor por defecto). Los demás tabItemDropdown abren su popover; en la ficha de opción Estilo, Tipo y Strike navegan a la variante elegida (ver menusDe); Vencimientos y el Tipo de contrato del futuro solo cierran el menú (navegación no definida).
//   Navegar = cargar la misma pantalla con ?tipo=… (la acción es el valor por defecto). Los demás tabItemDropdown abren su popover; en la ficha de opción Estilo, Tipo y Strike navegan a la variante elegida (ver menusDe); Vencimientos y el Tipo de contrato del futuro solo cierran el menú (navegación no definida).
// Datos de ejemplo: los de FichaAccion (src/data/ficha-accion.js); el resto, de los textos del Figma (el «CFD IBERDOLA» del Figma se ha escrito IBERDROLA).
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
import VentanaContratacion from '../components/prototipo/VentanaContratacion.js'
import Facilitador, { valoresPorDefecto } from '../components/prototipo/Facilitador.js'

const img = (f) => new URL('../assets/fichas-hibridas/' + f, import.meta.url).href
const logo = new URL('../assets/logos/iso-ibe.svg', import.meta.url).href
const BOLSAS = { label: 'Bolsas y derivados', href: '#' }
const DERIVADOS = { label: 'Derivados', href: '#' }
const MENU = accion.producto.secondaryActions // elipsis: solo la acción y el CFD lo llevan en el Figma
const R7 = { riskLevel: 7, maxRisk: 7 }
const base = { logoURL: logo, currency: 'EUR', updated: '11:39h' }

// Tabs de producto de las fichas de derivados (CFD, futuro, opción; Jon, 2026-12-17): solo «Subyacente» (→ ficha de la acción); sin los hermanos (CFD, Futuros, Opciones, Warrants).
// Tabs del Figma: { label, active? (la seleccionada al cargar), menu? (tabItemDropdown: clave de menusDe), go? (navega a otra ficha), panel? (listado), grupo? (derivado de la acción: en mobile va dentro del dropdown «Derivados») }
const SUBYACENTE = [{ label: 'Subyacente', go: 'accion' }]
const VENCIMIENTOS = ['15/01/2027', '19/02/2027', '19/03/2027', '18/06/2027', '17/09/2027', '18/12/2027'] // popoverVencimiento (3909:29909)
const STRIKES = ['19', '20', '21', '22', '23'] // precios de ejercicio de ejemplo (Jon, 2026-12-03); 21 es el de la ficha por defecto
// Ficha de opción (Jon, 2026-12-03): cada combo ofrece SOLO lo que no es la ficha actual y al elegir se navega a esa variante (?estilo=…&contrato=…&strike=…): Estilo → el otro estilo de ejercicio ·
// «Tipo» (antes «Tipo de contrato») → el otro tipo (Call ↔ Put) · Strike → otro precio de ejercicio. Vencimientos queda como estaba (solo cierra el menú). Mismas capturas para todas las variantes (datos de ejemplo).
const menusDe = (c) => ({
  vencimientos: VENCIMIENTOS.map((t) => ({ t })),
  contrato: [{ t: 'Diferencias' }], // futuro: popoverContract (3909:29862)
  estilo: [{ t: c.estilo === 'europeo' ? 'Americano' : 'Europeo', nav: { estilo: c.estilo === 'europeo' ? 'americano' : 'europeo' } }],
  tipo: [{ t: c.contrato === 'put' ? 'Call' : 'Put', nav: { contrato: c.contrato === 'put' ? 'call' : 'put' } }],
  strike: STRIKES.filter((k) => k !== c.strike).map((k) => ({ t: k + '€', nav: { strike: k } })),
})
const FICHAS = {
  accion: {
    label: 'Acción', familia: 'accion', riesgo: accion.riesgo, riesgoTipo: 'caja',
    header: { ...accion.producto, ctaText: undefined, breadcrumbs: [BOLSAS, { label: 'Bolsa Nacional', href: '#' }, { label: 'IBERDROLA' }] },
    // (Jon, 2026-12-03, a petición de dirección) sin «Productos relacionados»: los derivados son tabs normales tras «Resumen». CFDs navega a su ficha; Futuros, Opciones y Warrants cargan su listado bajo las tabs sin salir de la acción (`panel`; hash #futuros / #opciones / #warrants); «Resumen» (la activa al cargar) va tras ellos (Jon, 2026-12-04; Figma 3976:38729)
    tabs: [{ label: 'CFD', go: 'cfd', grupo: 'derivados' }, { label: 'Futuros', panel: 'futuros', slug: 'futuros', grupo: 'derivados' }, { label: 'Opciones', panel: 'opciones', slug: 'opciones', grupo: 'derivados' }, { label: 'Warrants', panel: 'warrants', slug: 'warrants', grupo: 'derivados' }, { label: 'Resumen', active: true }, { label: 'Fundamentales' }, { label: 'Análisis R4' }, { label: 'Técnico' }, { label: 'Gráfico' }, { label: 'Gráfico avanzado' }],
    cols: 'accion', izq: 'accion-izq.webp', der: 'accion-der.webp',
  },
  cfd: {
    label: 'CFD', familia: 'cfd', riesgo: R7,
    header: { ...base, productName: 'CFD IBERDROLA', meta1: 'Garantía: 20%', market: { name: 'BME' }, price: '20,49', variation: 0.74, secondaryActions: MENU, breadcrumbs: [BOLSAS, DERIVADOS, { label: 'CFDs', href: '#' }, { label: 'CFD IBERDROLA' }] },
    tabs: [...SUBYACENTE, { label: 'Resumen', active: true }, { label: 'Calculadora' }, { label: 'Gráfico' }, { label: 'Gráfico avanzado' }],
    cols: 'cfd', izq: 'cfd-izq.webp', der: 'cfd-der.webp',
  },
  futuro: {
    label: 'Futuro', familia: 'futuro', riesgo: R7,
    header: { ...base, productName: 'Futuro IBERDROLA', meta1: 'Entregas', meta2: 'Mar 2027', market: { name: 'MEFF' }, price: '20,79', variation: 0, breadcrumbs: [BOLSAS, DERIVADOS, { label: 'Futuros', href: '#' }, { label: 'Futuro IBERDROLA' }] },
    tabs: [...SUBYACENTE, { label: 'Vencimientos', menu: 'vencimientos' }, { label: 'Tipo de contrato', menu: 'contrato' }, { label: 'Resumen', active: true }, { label: 'Gráfico' }, { label: 'Gráfico avanzado' }],
    cols: 'futuro', izq: 'futuro-izq.webp', der: 'futuro-der.webp',
  },
  opcion: {
    label: 'Ficha de opción', familia: 'opciones', riesgo: R7,
    header: { ...base, productName: 'Call IBERDROLA', meta1: '21€', meta2: 'Mar 2028', market: { name: 'MEFF' }, price: '1,61', variation: 0, breadcrumbs: [BOLSAS, DERIVADOS, { label: 'Opciones', href: '#' }, { label: 'Call IBERDROLA' }] },
    tabs: [...SUBYACENTE, { label: 'Estilo', menu: 'estilo' }, { label: 'Vencimientos', menu: 'vencimientos' }, { label: 'Tipo', menu: 'tipo' }, { label: 'Strike', menu: 'strike' }, { label: 'Resumen', active: true }, { label: 'Contratos' }],
    cols: 'opcion', izq: 'opcion-izq.webp', der: 'opcion-der.webp',
  },
}
const LISTADOS = {
  futuros: { img: 'listado-futuros.webp', alt: 'Ficha actual de r4.com: listado de futuros de IBERDROLA (captura de ejemplo)' },
  opciones: { img: 'listado-opciones.webp', alt: 'Ficha actual de r4.com: listado de opciones de IBERDROLA (captura de ejemplo)' },
  warrants: { img: 'listado-warrants.webp', alt: 'Ficha actual de r4.com: cotización de warrants de IBERDROLA (captura de ejemplo; en producción cada warrant abre un proceso de contratación de BNP Paribas, no incluido)' },
}
// Filas del listado de futuros (Figma 3976:38729): al elegir uno se va a la ficha de futuro (solo hay una: todas llevan a ella)
const FILAS_FUTUROS = ['18/12/26', '18/12/26', '15/01/27', '15/01/27', '19/02/27', '19/02/27', '19/03/27', '19/03/27', '18/06/27', '18/06/27', '17/09/27', '17/09/27', '17/12/27', '17/12/27'].map((v, i) => `IBERDROLA futuro ${v} (${i + 1})`)
// Filas del listado de opciones (Figma 3949:32673): al elegir una se va a su ficha. Solo hay una ficha de opción (Call IBERDROLA): todas llevan a ella.
const FILAS_OPCIONES = ['16', '16,5', '17', '17,5', '18', '18,5', '19', '19,5', '20', '20,5', '21', '22', '23', '24', '25', '26', '27', '28', '29', '30'].map((k) => `CALL IBERDROLA 12/2026 ${k}`)

const FACILITADOR = [
  { label: 'Tipo de usuario', controls: [{ id: 'usuario', type: 'radio', options: [{ value: 'logado', label: 'Cliente logado', default: true }, { value: 'potencial', label: 'Potencial' }, { value: 'sinLogar', label: 'Cliente sin logar' }] }] },
  { label: 'Mercado', controls: [{ id: 'mercado', type: 'radio', options: [{ value: 'open', label: 'Mercado abierto', default: true }, { value: 'closed', label: 'Mercado cerrado' }, { value: 'noMarket', label: 'Sin mercado' }] }] },
  { label: 'Opción (solo en la ficha de opción)', controls: [
    { id: 'estilo', type: 'radio', options: [{ value: 'americano', label: 'Americano', default: true }, { value: 'europeo', label: 'Europeo' }] },
    { id: 'contrato', type: 'radio', options: [{ value: 'call', label: 'Call', default: true }, { value: 'put', label: 'Put' }] },
    { id: 'strike', type: 'select', label: 'Strike', options: STRIKES.map((k) => ({ value: k, label: k + '€', default: k === '21' })) },
  ] },
  { label: 'Ficha (pantalla)', controls: [{ id: 'tipo', type: 'select', label: 'Ficha', options: Object.entries(FICHAS).map(([id, f]) => ({ value: id, label: f.label, default: id === 'accion' })) }] },
]

export default defineComponent({
  name: 'FichaHibrida',
  components: {
    Facilitador, VentanaContratacion, TemplateDetail, Menu, FixedProductTitle, R4Banda, RiskBox: _RiskBox, R4RiskBox, R4PageTitleProduct, R4Tabs, R4Sheet, R4Popover, R4NavigationItems,
    R4ButtonDock, ProductButton: _ProductButton, ProductActionsMenu: _ProductActionsMenu,
  },
  setup() {
    const caso = ref(valoresPorDefecto(FACILITADOR))
    const ficha = computed(() => FICHAS[caso.value.tipo] || FICHAS.accion)
    const producto = computed(() => {
      const h = ficha.value.header
      if (caso.value.tipo !== 'opcion') return h
      const nombre = `${caso.value.contrato === 'put' ? 'Put' : 'Call'} IBERDROLA`
      return { ...h, productName: nombre, meta1: caso.value.strike + '€', breadcrumbs: [...h.breadcrumbs.slice(0, -1), { label: nombre }] }
    })
    const conPrecio = computed(() => producto.value.price !== undefined)
    const conAcciones = computed(() => producto.value.showActions !== false)
    const titulo = computed(() => {
      const { ctaText, ...resto } = producto.value
      const estado = caso.value.mercado !== 'open' ? caso.value.mercado : undefined
      return { ...resto, design: 'b', ...(conPrecio.value && estado ? { marketState: estado, updatedDate: resto.updatedDate || '27 ene 2026' } : {}) }
    })
    watchEffect(() => { document.title = `${producto.value.productName} · Ficha híbrida · Renta 4` })

    const titleVisible = ref(true)
    const contratacionOpen = ref(false)
    const actionsSheetOpen = ref(false)
    const contratar = () => { contratacionOpen.value = true }
    const actionItems = computed(() => (producto.value.secondaryActions || []).map((a) => ({ title: a.label, icon: a.icon, showLink: a.showLink, showLine: false, linkHref: '#' })))

    // Tabs: Los tabItemDropdown y los tabs que navegan (go) no se seleccionan; la activa al cargar es la marcada en el Figma.
    // Mobile (< 600, ancho del contenedor r4page; Jon, 2026-12-17): en la ficha de la acción los derivados (CFD, Futuros, Opciones, Warrants) van dentro de un tabItemDropdown «Derivados».
    // La selección se guarda por clave (slug o etiqueta), no por índice, porque el índice cambia al pasar de desktop a mobile.
    const clave = (t) => t.slug || t.label
    const movil = ref(false)
    const completas = computed(() => ficha.value.tabs)
    const defs = computed(() => {
      if (!movil.value || !completas.value.some((t) => t.grupo)) return completas.value
      const i = completas.value.findIndex((t) => t.grupo)
      return [...completas.value.slice(0, i), { label: 'Derivados', menu: 'derivados' }, ...completas.value.filter((t) => !t.grupo)]
    })
    const claveInicial = () => { const h = location.hash.slice(1); const t = completas.value.find((x) => x.slug && x.slug === h) || completas.value.find((x) => x.active); return clave(t) }
    const activa = ref(claveInicial())
    const actual = computed(() => completas.value.find((t) => clave(t) === activa.value) || completas.value.find((t) => t.active)) // tab (de la lista completa) cuyo contenido se muestra
    const tab = computed(() => defs.value.findIndex((t) => clave(t) === activa.value)) // -1 si la activa vive dentro del dropdown de mobile
    let porFlecha = false // las flechas del teclado mueven la selección: en los tabs que navegan (go) no deben sacarte de la página
    const onTabKey = (e) => { if (['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(e.key)) { porFlecha = true; setTimeout(() => { porFlecha = false }) } }
    const seleccionar = (t) => {
      activa.value = clave(t)
      history.replaceState(null, '', location.pathname + location.search + (t.slug ? '#' + t.slug : ''))
    }
    const onChange = (i) => {
      const t = defs.value[i]
      if (t.go) { if (!porFlecha) location.href = urlDe(t.go) + (t.hash ? '#' + t.hash : ''); return }
      seleccionar(t)
    }
    const popover = ref(null) // { i, top, left } del popover (desktop), relativo a la barra de tabs
    const sheet = ref(null) // índice del dropdown abierto en bottom sheet (< 1024)
    const abierto = computed(() => (popover.value ? popover.value.i : sheet.value))
    const tabs = computed(() => defs.value.map((t, i) => ({ id: `hib-tab-${i}`, panelId: 'hib-panel', label: t.label, icon: t.icon, ...(t.menu ? { dropdown: true, expanded: abierto.value === i } : {}) })))

    // Navegar = cargar la misma pantalla con ?tipo=…, conservando el resto de parámetros (Facilitador, ?f=0…); la acción es la ficha por defecto
    const DEFECTO = { estilo: 'americano', contrato: 'call', strike: '21' }
    const urlDe = (tipo, extra = {}) => {
      const q = new URLSearchParams(location.search)
      if (tipo === 'accion') q.delete('tipo'); else q.set('tipo', tipo)
      for (const [k, v] of Object.entries(extra)) { if (v === DEFECTO[k]) q.delete(k); else q.set(k, v) }
      return location.pathname + (q.toString() ? '?' + q : '')
    }
    const irA = (tipo, e, extra, hash) => { e.preventDefault(); location.href = urlDe(tipo, extra) + (hash ? '#' + hash : '') }
    // Items de cada menú desplegable (ver menusDe)
    const itemsDe = (i) => {
      const k = defs.value[i] && defs.value[i].menu
      // Derivados (mobile): CFD navega a su ficha; Futuros, Opciones y Warrants cargan su listado bajo las tabs. Sin chevron (showLink false): Jon, 2026-12-17
      if (k === 'derivados') return completas.value.filter((t) => t.grupo).map((t) => ({ title: t.label, def: t, showLink: false, showLine: false, linkHref: t.go ? urlDe(t.go) : '#' + t.slug }))
      return (menusDe(caso.value)[k] || []).map((m) => ({ title: m.t, nav: m.nav, showLink: false, showLine: false, linkHref: m.nav ? urlDe(caso.value.tipo, m.nav) : '#' }))
    }
    const itemsAbierto = computed(() => (abierto.value === null || abierto.value === undefined ? [] : itemsDe(abierto.value)))
    const tituloAbierto = computed(() => (abierto.value === null || abierto.value === undefined ? '' : defs.value[abierto.value].label))
    const elegir = (it, e) => { if (it.def) { e.preventDefault(); cerrar(); if (it.def.go) location.href = urlDe(it.def.go); else seleccionar(it.def) } else if (it.nav) irA(caso.value.tipo, e, it.nav); else { e.preventDefault(); cerrar() } }
    const cerrar = () => { popover.value = null; sheet.value = null }
    const onDropdown = async ({ index, expanded }) => {
      if (!expanded) { cerrar(); return }
      cerrar()
      const tabsEl = document.querySelector('.hib__tabs')
      const btn = document.getElementById(`hib-tab-${index}`)
      if (tabsEl && btn) { const b = btn.getBoundingClientRect(); const s = tabsEl.getBoundingClientRect(); popover.value = { i: index, top: b.bottom - s.top + 8, left: Math.max(0, Math.min(b.left - s.left, s.width - 240)) } }
      sheet.value = index
      await nextTick()
      // El CSS decide cuál se ve (popover en ≥ 1024, bottom sheet por debajo): se descarta el que quede oculto
      const hoja = document.querySelector('.hib__sheet--related')
      if (hoja && getComputedStyle(hoja).display === 'none') sheet.value = null
      else popover.value = null
    }
    const onDocClick = (e) => { if (popover.value && !e.target.closest('.hib__popover, .r4-tabs__item--dropdown')) popover.value = null }
    const onKey = (e) => { if (e.key === 'Escape') popover.value = null }
    let ro = null
    onMounted(() => {
      document.addEventListener('click', onDocClick); document.addEventListener('keydown', onKey)
      const cont = document.querySelector('.hib__tabs')?.closest('.r4-layout-modes') // ancho del contenedor (no del viewport); mobile < 600
      if (cont && window.ResizeObserver) { ro = new ResizeObserver(() => { const m = cont.clientWidth < 600; if (m !== movil.value) { movil.value = m; cerrar() } }); ro.observe(cont) }
    })
    onBeforeUnmount(() => { if (ro) ro.disconnect(); document.removeEventListener('click', onDocClick); document.removeEventListener('keydown', onKey) })

    return { FILAS_FUTUROS, LISTADOS, onChange, onTabKey, caso, FACILITADOR, ficha, producto, titulo, conPrecio, conAcciones, titleVisible, contratacionOpen, contratar, actionsSheetOpen, actionItems, tab, actual, tabs, popover, sheet, itemsAbierto, tituloAbierto, elegir, cerrar, onDropdown, urlDe, irA, FILAS_OPCIONES, img }
  },
  template: `
    <TemplateDetail header-sticky="main" surface="default">
      <template #header>
        <Menu type="default" :client="caso.usuario" />
      </template>
      <template #header-extra>
        <FixedProductTitle v-if="conPrecio" :visible="!titleVisible" :product-name="producto.productName" :logo-u-r-l="producto.logoURL" :price="producto.price" :currency="producto.currency" :variation="producto.variation" :variation-unit="producto.variationUnit" :market="producto.market" :actions="conAcciones" @cta="contratar" />
      </template>

      <R4Banda v-if="ficha.riesgo" layout="12" class="ficha__w0">
        <RiskBox v-if="ficha.riesgoTipo === 'caja'" v-bind="ficha.riesgo" /><R4RiskBox v-else v-bind="ficha.riesgo" />
      </R4Banda>

      <R4Banda layout="12" class="ficha__w1">
        <R4PageTitleProduct v-bind="titulo" @visible-change="titleVisible = $event" @cta="contratar" />
      </R4Banda>

      <R4Banda layout="12" class="ficha__w2">
        <div class="hib__tabs" @keydown.capture="onTabKey">
          <R4Tabs :tabs="tabs" :active-tab="tab" type="divider" layout="scrollable" aria-label="Secciones del producto" @change="onChange" @dropdown="onDropdown" />
          <div v-if="popover" class="hib__popover" role="dialog" :aria-label="tituloAbierto" :style="{ top: popover.top + 'px', left: popover.left + 'px' }">
            <R4Popover width="default">
              <R4NavigationItems size="small" density="narrow" :icon-is-boxed="false" :items="itemsAbierto" :aria-label="tituloAbierto" @select="elegir" />
            </R4Popover>
          </div>
        </div>
      </R4Banda>

      <R4Banda id="hib-panel" layout="12" class="ficha__w3" role="tabpanel" :aria-labelledby="tab >= 0 ? 'hib-tab-' + tab : undefined">
        <div v-if="actual.panel" class="hib__listado">
          <img :src="img(LISTADOS[actual.panel].img)" :alt="LISTADOS[actual.panel].alt" />
          <ul v-if="actual.panel === 'futuros'" class="hib__filas hib__filas--futuros" aria-label="Futuros de IBERDROLA">
            <li v-for="f in FILAS_FUTUROS" :key="f"><a :href="urlDe('futuro')" :aria-label="f" @click="irA('futuro', $event)"></a></li>
          </ul>
          <ul v-else-if="actual.panel === 'opciones'" class="hib__filas" aria-label="Opciones de IBERDROLA">
            <li v-for="f in FILAS_OPCIONES" :key="f"><a :href="urlDe('opcion')" :aria-label="f" @click="irA('opcion', $event)"></a></li>
          </ul>
        </div>
        <div v-else-if="actual.active" class="hib__actual" :class="'hib__actual--' + ficha.cols">
          <img class="hib__captura" :src="img(ficha.izq)" alt="Ficha actual de r4.com: gráfico y datos de cotización (captura de ejemplo)" />
          <div class="hib__right">
            <RiskBox v-if="ficha.riesgo && ficha.riesgoTipo === 'caja'" class="ficha__riskbox-inline hib__riesgo" v-bind="ficha.riesgo" /><R4RiskBox v-else-if="ficha.riesgo" class="ficha__riskbox-inline hib__riesgo" v-bind="ficha.riesgo" />
            <img class="hib__captura" :src="img(ficha.der)" alt="Ficha actual de r4.com: rentabilidades y otros datos (captura de ejemplo)" />
          </div>
        </div>
        <p v-else class="ficha__placeholder">Contenido de «{{ actual.label }}» no incluido en el prototipo.</p>
      </R4Banda>

      <template #dock>
        <R4ButtonDock v-if="conAcciones">
          <ProductActionsMenu v-if="actionItems.length" :actions="producto.secondaryActions" as-sheet @open="actionsSheetOpen = true" />
          <ProductButton action="sell" @click="contratar" />
          <ProductButton action="buy" @click="contratar" />
        </R4ButtonDock>
      </template>

      <template #overlay>
        <VentanaContratacion :open="contratacionOpen" @close="contratacionOpen = false" />
        <Facilitador v-model:values="caso" :groups="FACILITADOR" />
        <R4Sheet class="ficha__sheet hib__sheet--related" position="bottom" :title="tituloAbierto" :open="sheet !== null" @close="sheet = null">
          <R4NavigationItems size="medium" density="narrow" :icon-is-boxed="false" :items="itemsAbierto" :aria-label="tituloAbierto" @select="elegir" />
        </R4Sheet>
        <R4Sheet class="ficha__sheet ficha__sheet--actions" position="bottom" title="Más acciones" :open="actionsSheetOpen" @close="actionsSheetOpen = false">
          <R4NavigationItems size="medium" density="narrow" :icon-is-boxed="false" :items="actionItems" aria-label="Más acciones" @select="actionsSheetOpen = false" />
        </R4Sheet>
      </template>
    </TemplateDetail>
  `,
})
