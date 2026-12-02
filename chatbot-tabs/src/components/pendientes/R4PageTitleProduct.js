// PENDIENTE-IT: no oficial. Sustituir cuando exista en la librería Vue.
// Reconstrucción desde Figma de R4PageTitleProduct (Específicos; catálogo: AEM, «Figma en progreso»; Confluence 3876028437, act. 8 oct 2026). Componente viejo/sin revisar:
// Figma y la doc traen `mediaQuery` y toda la visibilidad con booleanos (showLogo, showTicker…): en código NO existen (decisión de Jon: sin mediaQuery, lo resuelve el CSS
// por el ancho del contenedor `r4page`; lo opcional se deduce de los datos).
// API = tabla "API componente" (propuesta, «validar con IT»): productName (obligatorio), ticker, isin, index, price (number), currency ('EUR'), riskLevel, logoURL, breadcrumbs
// ({ label, href }[]), derivativeOptions, ctaText ('Contratar'), secondaryActions ({ label, onClick }[]).
// Extras del prototipo (datos que la tabla no recoge pero Figma muestra; avisados): showTagCaife (boolean, propiedad de Figma: R4Tag «Europa» blue bordered con ic-europe--solid tras el mercado; no está en Confluence), variation (número, % con signo), updated ('11:39h'), market ({ name, flag }),
// priceTarget ({ label, value, recommendation }), favourite (boolean) y eventos `favourite` / `cta` / `visible-change` (el producto entra/sale del viewport:
// lo usa la Template para mostrar FixedProductTitle en mobile).
// NO reconstruido: riskLevel (R4RiskBox/_RiskIndicator), ticker/isin/index/gestora/Morningstar (metadatos de otras fichas), combo de derivados (R4Chip multiple),
// secondary action de la doc (p. ej. «Crear plan» en fondos).
// Accesibilidad según la doc: breadcrumb <nav>; nombre del producto = <h1>; logo decorativo (aria-hidden); favorito con aria-pressed; la rentabilidad lleva el signo (+/-).
// Mobile (Figma): las acciones se muestran en el R4ButtonDock (capa fija); aquí quedan ocultas por CSS por debajo de 600 px. La Template monta el dock.
import { defineComponent, ref, computed, onMounted, onBeforeUnmount } from '../../../vendor/vue.esm-browser.prod.js'
import R4Breadcrumb from './R4Breadcrumb.js'
import R4Button from './R4Button.js'
import R4Tag from './R4Tag.js'
import _ProductActionsMenu from './_ProductActionsMenu.js'
import Icon from '../../icons/_Icon.js'

const fmt = (n, d = 2) => new Intl.NumberFormat('es-ES', { minimumFractionDigits: d, maximumFractionDigits: d }).format(n)

// _marketInfo (Figma Específicos 10941:1107; 2026-12-02, portado a esta copia): reloj de 14 + estado + «·» + hora/fecha. open: «Mercado abierto · hora» con reloj verde · closed: «Mercado cerrado · fecha» con reloj rojo · noMarket: solo reloj gris y fecha.
const MarketInfo = defineComponent({
  name: '_MarketInfo',
  props: { info: { type: Object, required: true } },
  template: `
    <div class="r4-pagetitleproduct__marketinfo" :class="'is-' + info.state">
      <svg class="r4-pagetitleproduct__marketinfo-clock" width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden="true" focusable="false"><path class="r4-pagetitleproduct__marketinfo-clock-bg" d="M0 7C0 3.13401 3.13401 0 7 0V0C10.866 0 14 3.13401 14 7V7C14 10.866 10.866 14 7 14V14C3.13401 14 0 10.866 0 7V7Z"/><path class="r4-pagetitleproduct__marketinfo-clock-fg" d="M7 0.21875C3.25391 0.21875 0.21875 3.25391 0.21875 7C0.21875 10.7461 3.25391 13.7812 7 13.7812C10.7461 13.7812 13.7812 10.7461 13.7812 7C13.7812 3.25391 10.7461 0.21875 7 0.21875ZM7 12.4688C3.97852 12.4688 1.53125 10.0215 1.53125 7C1.53125 3.97852 3.97852 1.53125 7 1.53125C10.0215 1.53125 12.4688 3.97852 12.4688 7C12.4688 10.0215 10.0215 12.4688 7 12.4688ZM8.68984 9.61406L6.36836 7.92695C6.28359 7.86406 6.23438 7.76563 6.23438 7.66172V3.17188C6.23438 2.99141 6.38203 2.84375 6.5625 2.84375H7.4375C7.61797 2.84375 7.76562 2.99141 7.76562 3.17188V7.04648L9.59219 8.37539C9.73984 8.48203 9.76992 8.68711 9.66328 8.83477L9.14922 9.54297C9.04258 9.68789 8.8375 9.7207 8.68984 9.61406Z"/></svg>
      <span v-if="info.label">{{ info.label }}</span><span v-if="info.label && info.value" aria-hidden="true">·</span><span v-if="info.value">{{ info.value }}</span>
    </div>
  `,
})

export default defineComponent({
  name: 'R4PageTitleProduct',
  components: { MarketInfo, R4Breadcrumb, R4Button, R4Tag, ProductActionsMenu: _ProductActionsMenu, Icon },
  props: {
    productName: { type: String, required: true },
    price: { type: Number, default: undefined },
    currency: { type: String, default: 'EUR' },
    logoURL: { type: String, default: undefined },
    breadcrumbs: { type: Array, default: () => [] },
    ctaText: { type: String, default: 'Contratar' },
    secondaryActions: { type: Array, default: () => [] },
    // extras del prototipo
    variation: { type: Number, default: undefined },
    updated: { type: String, default: undefined },
    updatedDate: { type: String, default: undefined },
    marketState: { type: String, default: undefined, validator: (v) => ['open', 'closed', 'noMarket'].includes(v) }, // _marketInfo: por defecto 'open' si hay hora y 'noMarket' si solo hay fecha
    market: { type: Object, default: undefined }, // { name, flag }
    showTagCaife: { type: Boolean, default: false }, // tag «Europa» (elegible Cuenta Europa, CAIFE); Figma también trae showTagSeleccion50 (no reconstruido)
    priceTarget: { type: Object, default: undefined }, // { label, value, recommendation }
    favourite: { type: Boolean, default: false },
  },
  emits: ['favourite', 'cta', 'visible-change', 'action'],
  setup(props, { emit }) {
    const root = ref(null)
    const isFav = ref(props.favourite)
    const toggleFav = () => { isFav.value = !isFav.value; emit('favourite', isFav.value) }
    const symbol = computed(() => ({ EUR: '€', USD: '$', GBP: '£' }[props.currency] || props.currency))
    const priceText = computed(() => (props.price === undefined ? '' : fmt(props.price, props.price < 1 ? 3 : 2)))
    const variationText = computed(() => (props.variation === undefined ? '' : fmt(Math.abs(props.variation))))
    const marketInfo = computed(() => { const st = props.marketState || (props.updated ? 'open' : props.updatedDate ? 'noMarket' : null); if (!st) return null; return { state: st, label: st === 'open' ? 'Mercado abierto' : st === 'closed' ? 'Mercado cerrado' : '', value: st === 'open' ? props.updated : (props.updatedDate || props.updated) } })
    const sign = computed(() => (props.variation >= 0 ? '+' : '−'))
    const tone = computed(() => (props.variation >= 0 ? 'positive' : 'negative'))

    // Avisa a la Template cuando el bloque sale del viewport (por debajo de la cabecera fija) para mostrar FixedProductTitle (todos los anchos).
    // El margen superior es la altura real del Menu (134 en desktop, 56 en tablet/mobile); se recalcula al cambiar el tamaño de la ventana.
    let io = null
    const observe = () => {
      if (io) io.disconnect()
      // Con la cabecera `headerSticky="main"` solo la barra principal queda fija (el .menu es display: contents y no tiene caja): se mide esa barra.
      const bar = [...document.querySelectorAll('.template-detail__header--main .menu__main, .template-detail__header--main .menu__compact')].find((el) => el.getClientRects().length)
      const menu = root.value.closest('.template-detail__header, body')?.querySelector('.menu')
      const top = bar ? bar.getBoundingClientRect().height : menu ? menu.getBoundingClientRect().height : parseFloat(getComputedStyle(root.value).getPropertyValue('--r4-menu-height')) || 0
      io = new IntersectionObserver(([e]) => emit('visible-change', e.isIntersecting), { rootMargin: `-${Math.round(top)}px 0px 0px 0px` })
      io.observe(root.value)
    }
    onMounted(() => { observe(); window.addEventListener('resize', observe) })
    onBeforeUnmount(() => { window.removeEventListener('resize', observe); io && io.disconnect() })

    return { root, marketInfo, isFav, toggleFav, symbol, priceText, variationText, sign, tone }
  },
  template: `
    <div ref="root" class="r4-pagetitleproduct">
      <R4Breadcrumb v-if="breadcrumbs.length" :items="breadcrumbs" />
      <div class="r4-pagetitleproduct__title">
        <div class="r4-pagetitleproduct__data">
          <img v-if="logoURL" class="r4-pagetitleproduct__logo" :src="logoURL" alt="" aria-hidden="true" />
          <div class="r4-pagetitleproduct__info">
            <div class="r4-pagetitleproduct__name">
              <h1 class="r4-pagetitleproduct__heading">{{ productName }}</h1>
              <button type="button" class="r4-pagetitleproduct__fav" :class="{ 'is-added': isFav }" :aria-pressed="isFav ? 'true' : 'false'" :aria-label="isFav ? 'Quitar de favoritos' : 'Añadir a favoritos'" @click="toggleFav">
                <Icon :name="isFav ? 'ic-star-24--solid' : 'ic-star-24'" />
              </button>
            </div>
            <div v-if="market || showTagCaife" class="r4-pagetitleproduct__metadata">
              <span v-if="market" class="r4-pagetitleproduct__market"><Icon v-if="market.flag" :name="market.flag" /><span>{{ market.name }}</span></span>
              <R4Tag v-if="showTagCaife" size="small" color="blue" bordered icon="ic-europe--solid" text="Europa" />
            </div>
          </div>
        </div>

        <div class="r4-pagetitleproduct__price-actions">
          <div class="r4-pagetitleproduct__left">
            <div class="r4-pagetitleproduct__price">
              <span class="r4-pagetitleproduct__amount"><span class="r4-pagetitleproduct__amount-value">{{ priceText }}</span><span class="r4-pagetitleproduct__currency">{{ symbol }}</span></span>
              <span v-if="variation !== undefined" class="r4-pagetitleproduct__variation" :class="'is-' + tone"><span>{{ sign }}</span><span class="r4-pagetitleproduct__variation-value">{{ variationText }}</span><span class="r4-pagetitleproduct__variation-unit">%</span></span>
              <MarketInfo v-if="marketInfo" :info="marketInfo" />
            </div>
            <div v-if="priceTarget" class="r4-pagetitleproduct__target">
              <span class="r4-pagetitleproduct__target-info">
                <Icon name="ic-bullseye-arrow" />
                <span class="r4-pagetitleproduct__target-label">{{ priceTarget.label }}</span>
                <span class="r4-pagetitleproduct__target-value">{{ priceTarget.value }}</span>
              </span>
              <R4Tag v-if="priceTarget.recommendation" size="small" color="neutralDark" icon="ic-tachometer-average" :text="priceTarget.recommendation" />
            </div>
          </div>
          <div class="r4-pagetitleproduct__actions">
            <ProductActionsMenu v-if="secondaryActions.length" :actions="secondaryActions" placement="down" @action="$emit('action', $event)" />
            <R4Button type="primary" icon="ic-shopping-cart" :text="ctaText" @click="$emit('cta')" />
          </div>
        </div>
      </div>
    </div>
  `,
})
