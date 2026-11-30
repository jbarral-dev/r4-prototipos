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
//   marketStatus ('Mercado abierto' por defecto; solo diseño B): sustituye a «Actualizado» cuando el dato trae hora; sin hora (fondos, planes, renta fija privada: solo fecha) se mantiene «Actualizado».
//   design ('a' por defecto | 'b'; Jon, 2026-11-30, prototipo «Ficha de acción - B», Figma 8158:3676 actualizado): en 'b' el importe y la variación van en Bold y el precio objetivo (_priceTargetR4, oculto por defecto en Figma) ya no es un bloque junto al precio:
//     va en la línea de «Actualizado» (desktop: tras un separador de 1 px; mobile: en su propia fila, a 16) como icono ic-bullseye-arrow · «Precio objetivo R4» · importe Bold + R4Tag small con la palabra (Comprar verde · Mantener neutralDark · Vender rojo). Provisional: si el jefe lo aprueba, sustituye al diseño 'a'.
//   NUEVO (Figma): meta1 (p. ej. ticker, «Garantía: 20%»), meta2 (p. ej. ISIN, «Mar 2027»), rating (1-5 estrellas Morningstar; 3 de 5 = 3 llenas y 2 en contorno), showTagSeleccion50 (R4Tag ámbar «Selección 50»),
//   showActions (por defecto true: Figma `showActions`; con false no se pinta la capa de acciones: IBEX 35).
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
const RECOMENDACION = { Comprar: { letter: 'C', color: 'green' }, Mantener: { letter: 'M', color: 'neutralDark' }, Vender: { letter: 'V', color: 'red' } }

export default defineComponent({
  name: 'R4PageTitleProduct',
  components: { R4Breadcrumb, R4Tag, ProductActionsMenu: _ProductActionsMenu, ProductButton: _ProductButton, ProductDefaultLogo: _ProductDefaultLogo, R4Rating: _Rating, Icon },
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
    marketStatus: { type: String, default: 'Mercado abierto' }, // solo diseño B: texto previo a la fecha/hora (Jon, 2026-11-30: según la hora será «Mercado cerrado»)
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
    // Metadatos de texto: meta1 · meta2 · mercado. Todos salvo el primero visible llevan un separador de 1 px delante (en Figma lo oculta el diseñador).
    const metaTexts = computed(() => [props.meta1, props.meta2, props.market && props.market.name].filter(Boolean))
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

    return { root, isFav, toggleFav, symbol, priceText, variationText, sign, tone, metaTexts, hasMetadata, target }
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
              <button type="button" class="r4-pagetitleproduct__fav" :class="{ 'is-added': isFav }" :aria-pressed="isFav ? 'true' : 'false'" :aria-label="isFav ? 'Quitar de favoritos' : 'Añadir a favoritos'" @click="toggleFav">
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

        <div class="r4-pagetitleproduct__price-actions">
          <div class="r4-pagetitleproduct__left">
            <div class="r4-pagetitleproduct__price">
              <div class="r4-pagetitleproduct__amount-row">
                <span class="r4-pagetitleproduct__amount"><span class="r4-pagetitleproduct__amount-value">{{ priceText }}</span><span class="r4-pagetitleproduct__currency">{{ symbol }}</span></span>
                <span v-if="variation !== undefined" class="r4-pagetitleproduct__variation" :class="'is-' + tone"><span v-if="sign" class="r4-pagetitleproduct__variation-sign">{{ sign }}</span><span class="r4-pagetitleproduct__variation-value">{{ variationText }}</span><span class="r4-pagetitleproduct__variation-unit">{{ variationUnit }}</span></span>
              </div>
              <div v-if="design === 'b' ? (updated || updatedDate || target) : false" class="r4-pagetitleproduct__bottom">
                <div v-if="updated || updatedDate" class="r4-pagetitleproduct__updated"><span>{{ updated ? marketStatus : 'Actualizado' }}</span><span v-if="updatedDate">{{ updated ? updatedDate + ',' : updatedDate }}</span><span v-if="updated">{{ updated }}</span></div>
                <div v-if="target" class="r4-pagetitleproduct__target-b">
                  <i v-if="updated || updatedDate" class="r4-pagetitleproduct__separator" aria-hidden="true"></i>
                  <div class="r4-pagetitleproduct__target-b-row">
                    <span class="r4-pagetitleproduct__target-b-text"><Icon name="ic-bullseye-arrow" /><span>{{ target.label }}</span><span aria-hidden="true">·</span><strong>{{ target.amount }}{{ target.currency }}</strong></span>
                    <span v-if="target.rec" class="r4-pagetitleproduct__target-b-tag"><R4Tag :color="target.rec.color" :text="target.recommendation" /></span>
                  </div>
                </div>
              </div>
              <div v-else-if="updated || updatedDate" class="r4-pagetitleproduct__updated"><span>Actualizado</span><span v-if="updatedDate">{{ updated ? updatedDate + ',' : updatedDate }}</span><span v-if="updated">{{ updated }}</span></div>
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
