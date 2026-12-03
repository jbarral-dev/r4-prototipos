// PENDIENTE-IT: no oficial. Sustituir cuando exista en la librería Vue.
// Reconstrucción desde Figma de R4PageTitleProduct (Específicos 1.0, component set 8158:3676, variantes mediaQuery=desktop 8158:3677 y mobile 8158:3718; leído entero con use_figma el 2026-11-29, tras el rediseño de Jon).
// ESTA VERSIÓN SIGUE SOLO A FIGMA: Jon pidió ignorar Confluence (R4PageTitleProduct 3876028437 aún sin actualizar). Cuando se actualice, contrastar la API.
// Figma trae `mediaQuery` y la visibilidad con booleanos (showLogo, showMetadata, showMeta1…): en código NO existen (decisión de Jon: sin mediaQuery, lo resuelve el CSS por el ancho del contenedor `r4page`; lo opcional se deduce de los datos).
// Anatomía (desktop): R4Breadcrumb · [logo 80 | nombre + favorito + metadatos (meta1 · meta2 · mercado · rating Morningstar · tagSeleccion50 · tagCaife)] · [precio + rentabilidad / «Actualizado …» · _priceR4 (precio objetivo)] + acciones (menú · Vender · Comprar).
// Mobile: el R4Breadcrumb pasa a enlace de retroceso, el logo es de 56 y las acciones se van al R4ButtonDock (aquí quedan ocultas por CSS por debajo de 600 px; la Template monta el dock).
// Props (mismos nombres que la API anterior; lo nuevo, marcado):
//   productName (obligatorio), price (número o texto ya formateado), currency ('EUR' → €; otro símbolo se pinta tal cual: '%' en renta fija), logoURL (sin logo: _ProductDefaultLogo de Figma), breadcrumbs ({ label, href }[]),
//   favourite, secondaryActions (menú de elipsis), variation (número con signo; 0 = neutro, sin signo y en text/muted) + variationUnit ('%'; 'pbs' en Letras del Tesoro),
//   updated ('17:19h') + updatedDate ('17 Ene 2026'; opcional), market ({ name }; sin bandera: Figma ya no la lleva), priceTarget ({ value: '20,10 €', recommendation: 'Comprar' | 'Mantener' | 'Vender' } → _priceR4),
//   showTagCaife (R4Tag «Europa»).
//   (diseño B, 2026-12-02, Figma 8158:3676 con _marketInfo / _priceTargetR4 / _rentability nuevos) _marketInfo reemplaza a «Actualizado»: open = reloj verde + «Mercado abierto · hora» · closed = reloj rojo + «Mercado cerrado · fecha» · noMarket = reloj gris + fecha. El tag del precio objetivo lleva icono (velocímetro rápido/medio/lento).
//   meta3 (3.er metadato; hay hasta 4: meta1 · meta2 · meta3 · mercado). marketState ('open' | 'closed' | 'noMarket'; _marketInfo, en los dos diseños; por defecto 'open' si hay hora y 'noMarket' si solo hay fecha).
//   design ('a' por defecto | 'b'; Jon, 2026-11-30, prototipo «Ficha de acción - B», Figma 8158:3676 actualizado): en 'b' el importe y la variación van en Bold y el precio objetivo (_priceTargetR4, oculto por defecto en Figma) ya no es un bloque junto al precio:
//     va en la línea de «Actualizado» (desktop: tras un separador de 1 px; mobile: en su propia fila, a 16) como icono ic-bullseye-arrow · «Precio objetivo R4» · importe Bold + R4Tag small con la palabra (Comprar verde · Mantener neutralDark · Vender rojo). Provisional: si el jefe lo aprueba, sustituye al diseño 'a'.
//   NUEVO (Figma): meta1 (p. ej. ticker, «Garantía: 20%»), meta2 (p. ej. ISIN, «Mar 2027»), rating (1-5 estrellas Morningstar; 3 de 5 = 3 llenas y 2 en contorno), showTagSeleccion50 (R4Tag ámbar «Selección 50»),
//   showActions (por defecto true: Figma `showActions`; con false no se pinta la capa de acciones: IBEX 35).
//   showFavourite (por defecto true; 2026-12-03, listados de opciones y warrants de Figma): con false no se pinta la estrella. Sin `price` y con showActions=false desaparece también la capa de precio y acciones (título «Opciones IBERDROLA»).
//   SUSTITUYE a `ctaText`: las acciones ya no son «Contratar» sino menú + «Vender» + «Comprar» (_ProductButton).
// Eventos: favourite · cta ({ action: 'buy' | 'sell' }) · action (elemento del menú) · visible-change (el bloque entra/sale del viewport: lo usa la Template para mostrar FixedProductTitle en mobile).
// NO reconstruido: R4Link oculto de _priceR4 y la variante `analysis` más allá de comprar/mantener/vender; riskLevel, combo de derivados y secondary action de la doc antigua.
// Accesibilidad: breadcrumb <nav>; nombre del producto = <h1>; logo decorativo (aria-hidden); favorito con aria-pressed; la rentabilidad lleva el signo; el rating es role="img" («3 de 5 estrellas»); la letra de recomendación lleva su nombre completo (aria-label) y, al pasar el ratón, un tooltip nativo (title) con la palabra completa: «Comprar», «Mantener» o «Vender» (Jon, 2026-11-30).
import { defineComponent, ref, computed, onMounted, onBeforeUnmount } from '../../../vendor/vue.esm-browser.prod.js'
import R4Breadcrumb from './R4Breadcrumb.js'
import R4Tag from './R4Tag.js'
import _ProductActionsMenu from './_ProductActionsMenu.js'
import _ProductButton from './_ProductButton.js'
import _ProductDefaultLogo from './_ProductDefaultLogo.js'
import _Rating from './_Rating.js'
import Icon from '../../icons/_Icon.js'

const fmt = (n, min = 2, max = 2) => new Intl.NumberFormat('es-ES', { minimumFractionDigits: min, maximumFractionDigits: max }).format(n)
const RECOMENDACION = { Comprar: { letter: 'C', color: 'green', icon: 'ic-tachometer-fast' }, Mantener: { letter: 'M', color: 'neutralDark', icon: 'ic-tachometer-average' }, Vender: { letter: 'V', color: 'red', icon: 'ic-tachometer-slow' } }

// _marketInfo (Figma Específicos 10941:1107; 2026-12-02): reloj de 14 + estado + «·» + hora/fecha. open: «Mercado abierto · hora» con reloj verde · closed: «Mercado cerrado · fecha» con reloj rojo · noMarket: solo reloj gris y fecha.
const MarketInfo = defineComponent({
  name: '_MarketInfo',
  props: { market: { type: Object, required: true } },
  template: `
    <div class="r4-pagetitleproduct__market" :class="'is-' + market.state">
      <svg class="r4-pagetitleproduct__clock" width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden="true" focusable="false"><path class="r4-pagetitleproduct__clock-bg" d="M0 7C0 3.13401 3.13401 0 7 0V0C10.866 0 14 3.13401 14 7V7C14 10.866 10.866 14 7 14V14C3.13401 14 0 10.866 0 7V7Z"/><path class="r4-pagetitleproduct__clock-fg" d="M7 0.21875C3.25391 0.21875 0.21875 3.25391 0.21875 7C0.21875 10.7461 3.25391 13.7812 7 13.7812C10.7461 13.7812 13.7812 10.7461 13.7812 7C13.7812 3.25391 10.7461 0.21875 7 0.21875ZM7 12.4688C3.97852 12.4688 1.53125 10.0215 1.53125 7C1.53125 3.97852 3.97852 1.53125 7 1.53125C10.0215 1.53125 12.4688 3.97852 12.4688 7C12.4688 10.0215 10.0215 12.4688 7 12.4688ZM8.68984 9.61406L6.36836 7.92695C6.28359 7.86406 6.23438 7.76563 6.23438 7.66172V3.17188C6.23438 2.99141 6.38203 2.84375 6.5625 2.84375H7.4375C7.61797 2.84375 7.76562 2.99141 7.76562 3.17188V7.04648L9.59219 8.37539C9.73984 8.48203 9.76992 8.68711 9.66328 8.83477L9.14922 9.54297C9.04258 9.68789 8.8375 9.7207 8.68984 9.61406Z"/></svg>
      <span v-if="market.label">{{ market.label }}</span><span v-if="market.label && market.value" aria-hidden="true">·</span><span v-if="market.value">{{ market.value }}</span>
    </div>
  `,
})

export default defineComponent({
  name: 'R4PageTitleProduct',
  components: { MarketInfo, R4Breadcrumb, R4Tag, ProductActionsMenu: _ProductActionsMenu, ProductButton: _ProductButton, ProductDefaultLogo: _ProductDefaultLogo, R4Rating: _Rating, Icon },
  props: {
    productName: { type: String, required: true },
    price: { type: [Number, String], default: undefined },
    currency: { type: String, default: 'EUR' },
    logoURL: { type: String, default: undefined },
    breadcrumbs: { type: Array, default: () => [] },
    secondaryActions: { type: Array, default: () => [] },
    favourite: { type: Boolean, default: false },
    variation: { type: Number, default: undefined },
    variationUnit: { type: String, default: '%' },
    updated: { type: String, default: undefined },
    updatedDate: { type: String, default: undefined },
    market: { type: Object, default: undefined }, // { name }
    priceTarget: { type: Object, default: undefined }, // { value, recommendation }
    showTagCaife: { type: Boolean, default: false },
    // nuevo (Figma, 2026-11-29)
    meta1: { type: String, default: undefined },
    meta2: { type: String, default: undefined },
    rating: { type: Number, default: 0 },
    showTagSeleccion50: { type: Boolean, default: false },
    showActions: { type: Boolean, default: true },
    showFavourite: { type: Boolean, default: true }, // NUEVO (Figma, listados de opciones y warrants, 2026-12-03): el título sin estrella de favoritos
    marketState: { type: String, default: undefined, validator: (v) => ['open', 'closed', 'noMarket'].includes(v) }, // _marketInfo (diseños A y B)
    meta3: { type: String, default: undefined },
    design: { type: String, default: 'a', validator: (v) => ['a', 'b'].includes(v) },
  },
  emits: ['favourite', 'cta', 'visible-change', 'action'],
  setup(props, { emit }) {
    const root = ref(null)
    const isFav = ref(props.favourite)
    const toggleFav = () => { isFav.value = !isFav.value; emit('favourite', isFav.value) }
    const symbol = computed(() => ({ EUR: '€', USD: '$', GBP: '£' }[props.currency] || props.currency))
    const priceText = computed(() => (props.price === undefined ? '' : typeof props.price === 'string' ? props.price : fmt(props.price, 2, props.price < 1 ? 3 : 2)))
    const variationText = computed(() => (props.variation === undefined ? '' : fmt(Math.abs(props.variation), 2, 3)))
    const tone = computed(() => (props.variation === 0 ? 'neutral' : props.variation > 0 ? 'positive' : 'negative'))
    const sign = computed(() => (tone.value === 'positive' ? '+' : tone.value === 'negative' ? '-' : ''))
    // _marketInfo (diseño B): estado del mercado + hora o fecha
    const market = computed(() => { const st = props.marketState || (props.updated ? 'open' : props.updatedDate ? 'noMarket' : null); if (!st) return null; return { state: st, label: st === 'open' ? 'Mercado abierto' : st === 'closed' ? 'Mercado cerrado' : '', value: st === 'open' ? props.updated : (props.updatedDate || props.updated) } })
    // Metadatos de texto: meta1 · meta2 · meta3 · mercado. Todos salvo el primero visible llevan un separador de 1 px delante (en Figma lo oculta el diseñador).
    const metaTexts = computed(() => [props.meta1, props.meta2, props.meta3, props.market && props.market.name].filter(Boolean))
    const hasMetadata = computed(() => metaTexts.value.length || props.rating > 0 || props.showTagSeleccion50 || props.showTagCaife)
    // _priceR4: «20,10 €» → importe y símbolo por separado, como los dos textos de Figma
    const target = computed(() => {
      const t = props.priceTarget
      if (!t) return null
      const m = String(t.value).match(/^(.*?)\s*([^\d,.\s]+)$/)
      const rec = RECOMENDACION[t.recommendation]
      return { label: (t.label || 'Precio objetivo R4').trim(), amount: m ? m[1] : t.value, currency: m ? m[2] : '', recommendation: t.recommendation, rec }
    })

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

    return { root, market, isFav, toggleFav, symbol, priceText, variationText, sign, tone, metaTexts, hasMetadata, target }
  },
  template: `
    <div ref="root" class="r4-pagetitleproduct" :class="{ 'r4-pagetitleproduct--b': design === 'b' }">
      <R4Breadcrumb v-if="breadcrumbs.length" :items="breadcrumbs" />
      <div class="r4-pagetitleproduct__title">
        <div class="r4-pagetitleproduct__data">
          <img v-if="logoURL" class="r4-pagetitleproduct__logo" :src="logoURL" alt="" aria-hidden="true" />
          <ProductDefaultLogo v-else class="r4-pagetitleproduct__logo r4-pagetitleproduct__logo--default" :name="productName" />
          <div class="r4-pagetitleproduct__info">
            <div class="r4-pagetitleproduct__name">
              <h1 class="r4-pagetitleproduct__heading">{{ productName }}</h1>
              <button v-if="showFavourite" type="button" class="r4-pagetitleproduct__fav" :class="{ 'is-added': isFav }" :aria-pressed="isFav ? 'true' : 'false'" :aria-label="isFav ? 'Quitar de favoritos' : 'Añadir a favoritos'" @click="toggleFav">
                <Icon :name="isFav ? 'ic-star-24--solid' : 'ic-star-24'" />
              </button>
            </div>
            <div v-if="hasMetadata" class="r4-pagetitleproduct__metadata">
              <span v-for="(t, i) in metaTexts" :key="t + i" class="r4-pagetitleproduct__meta" :class="{ 'has-separator': i > 0 }"><i v-if="i > 0" class="r4-pagetitleproduct__separator" aria-hidden="true"></i><span class="r4-pagetitleproduct__meta-text">{{ t }}</span></span>
              <R4Rating v-if="rating > 0" class="r4-pagetitleproduct__rating" outline :rating="rating" />
              <R4Tag v-if="showTagSeleccion50" size="small" color="amber" bordered icon="ic-award" text="Selección 50" />
              <R4Tag v-if="showTagCaife" size="small" color="blue" bordered icon="ic-europe--solid" text="Europa" />
            </div>
          </div>
        </div>

        <div v-if="price !== undefined || showActions" class="r4-pagetitleproduct__price-actions"><!-- sin precio ni acciones (listados de opciones y warrants, Figma): solo logo y nombre -->
          <div class="r4-pagetitleproduct__left">
            <div class="r4-pagetitleproduct__price">
              <div class="r4-pagetitleproduct__amount-row">
                <span class="r4-pagetitleproduct__amount"><span class="r4-pagetitleproduct__amount-value">{{ priceText }}</span><span class="r4-pagetitleproduct__currency">{{ symbol }}</span></span>
                <span v-if="variation !== undefined" class="r4-pagetitleproduct__variation" :class="'is-' + tone"><span v-if="sign" class="r4-pagetitleproduct__variation-sign">{{ sign }}</span><span class="r4-pagetitleproduct__variation-value">{{ variationText }}</span><span class="r4-pagetitleproduct__variation-unit">{{ variationUnit }}</span></span>
              </div>
              <div v-if="design === 'b' ? (market || target) : false" class="r4-pagetitleproduct__bottom">
                <MarketInfo v-if="market" :market="market" />
                <div v-if="target" class="r4-pagetitleproduct__target-b">
                  <i v-if="market" class="r4-pagetitleproduct__separator" aria-hidden="true"></i>
                  <div class="r4-pagetitleproduct__target-b-row">
                    <span class="r4-pagetitleproduct__target-b-text"><Icon name="ic-bullseye-arrow" /><span>{{ target.label }}</span><span aria-hidden="true">·</span><strong>{{ target.amount }}{{ target.currency }}</strong></span>
                    <span v-if="target.rec" class="r4-pagetitleproduct__target-b-tag"><R4Tag :color="target.rec.color" :icon="target.rec.icon" :text="target.recommendation" /></span>
                  </div>
                </div>
              </div>
              <MarketInfo v-else-if="market" :market="market" />
            </div>
            <div v-if="target && design !== 'b'" class="r4-pagetitleproduct__target">
              <div class="r4-pagetitleproduct__target-row">
                <span class="r4-pagetitleproduct__amount r4-pagetitleproduct__amount--target"><span class="r4-pagetitleproduct__amount-value">{{ target.amount }}</span><span class="r4-pagetitleproduct__currency">{{ target.currency }}</span></span>
                <span v-if="target.rec" class="r4-pagetitleproduct__analysis" role="img" :aria-label="'Recomendación: ' + target.recommendation" :title="target.recommendation"><R4Tag aria-hidden="true" :color="target.rec.color" :text="target.rec.letter" /></span>
              </div>
              <div class="r4-pagetitleproduct__target-label">Precio objetivo Renta 4</div>
            </div>
          </div>
          <div v-if="showActions" class="r4-pagetitleproduct__actions">
            <ProductActionsMenu v-if="secondaryActions.length" :actions="secondaryActions" placement="down" @action="$emit('action', $event)" />
            <ProductButton action="sell" @click="$emit('cta', { action: 'sell' })" />
            <ProductButton action="buy" @click="$emit('cta', { action: 'buy' })" />
          </div>
        </div>
      </div>
    </div>
  `,
})
