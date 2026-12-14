// PENDIENTE-IT: no oficial. Sustituir cuando exista en la librería Vue.
// Reconstrucción desde Figma de `fixedProductTitleLayer` (componente local del archivo "Proyectos - Fichas de Productos", 2756:76562; variantes mediaQuery = mobile | desktop; sin página de
// Confluence ni entrada en el catálogo). Es la capa que, al hacer scroll y salir R4PageTitleProduct del viewport, queda fija justo debajo de la cabecera.
//   · mobile (< 600): logo 24 + nombre del producto (Exo 2 Regular 16/24, truncado) a la izquierda; variación (Exo 2 Medium 12/16, SIN paréntesis) y precio (Exo 2 SemiBold 16/24) a la derecha, alineados abajo.
//   · desktop y tablet (≥ 600; tablet no tiene diseño): logo 24 (antes 32), nombre en body/l, separador y mercado (bandera 16 + nombre del índice/mercado), variación (Exo 2 Medium 14/20, sin paréntesis), precio (20) y botones Vender y Comprar medium.
//     (Releído el 2026-11-09 tras los ajustes de Jon en Figma: alto 56, antes 72.)
// mediaQuery NO es una prop (decisión de Jon): lo resuelve el CSS por el ancho del contenedor `r4page`; se renderizan los elementos de ambas variantes y el CSS oculta los que no tocan.
// Asociada a R4PageTitleProduct (Jon): la pantalla la muestra cuando el título emite `visible-change = false`; va en la cabecera sticky, debajo del Menu. Aparece y desaparece con fundido
// (0,2 s; sin animación con prefers-reduced-motion).
// Props (propias del prototipo; sin API definida): productName, logoURL, price (número o texto), currency, variation (número con signo) y variationUnit ('%'), market ({ name, flag }), actions, visible. Evento `cta` ({ action: 'buy' | 'sell' }).
// Los botones «Vender» y «Comprar» (_productButton medium, 32; antes «Contratar») son los únicos elementos interactivos y solo existen en la variante desktop (en mobile las acciones van en el R4ButtonDock).
import { defineComponent, computed } from '../../../vendor/vue.esm-browser.prod.js'
import _ProductButton from './_ProductButton.js'
import Icon from '../../icons/_Icon.js'

const fmt = (n, max = 2) => new Intl.NumberFormat('es-ES', { minimumFractionDigits: 2, maximumFractionDigits: max }).format(n)

export default defineComponent({
  name: 'FixedProductTitle',
  components: { ProductButton: _ProductButton, Icon },
  props: {
    productName: { type: String, required: true },
    logoURL: { type: String, default: undefined },
    price: { type: [Number, String], required: true }, // número o texto ya formateado (cada tipo de producto muestra sus decimales)
    currency: { type: String, default: 'EUR' },
    variation: { type: Number, default: undefined },
    variationUnit: { type: String, default: '%' }, // «pbs» en Letras del Tesoro
    market: { type: Object, default: undefined }, // { name, flag }
    actions: { type: Boolean, default: true }, // Vender y Comprar (Figma, 2026-11-30: ya no hay «Contratar»); false = sin botones (IBEX 35)
    visible: { type: Boolean, default: false },
  },
  emits: ['cta'],
  setup(props) {
    const symbol = computed(() => ({ EUR: '€', USD: '$', GBP: '£' }[props.currency] || props.currency))
    const tone = computed(() => (props.variation === 0 ? 'neutral' : props.variation > 0 ? 'positive' : 'negative'))
    const sign = computed(() => (tone.value === 'positive' ? '+' : tone.value === 'negative' ? '-' : ''))
    return { symbol, sign, tone, fmt }
  },
  template: `
    <Transition name="r4-fixedproducttitle">
    <div v-show="visible" class="r4-fixedproducttitle" :aria-hidden="visible ? undefined : 'true'">
      <div class="r4-fixedproducttitle__inner">
        <div class="r4-fixedproducttitle__left">
          <img v-if="logoURL" class="r4-fixedproducttitle__logo" :src="logoURL" alt="" aria-hidden="true" />
          <span class="r4-fixedproducttitle__name">{{ productName }}</span>
          <span v-if="market" class="r4-fixedproducttitle__market">
            <span class="r4-fixedproducttitle__market-item">
              <Icon v-if="market.flag" :name="market.flag" />
              <span>{{ market.name }}</span>
            </span>
          </span>
        </div>
        <div class="r4-fixedproducttitle__right">
          <span class="r4-fixedproducttitle__figures">
            <span v-if="variation !== undefined" class="r4-fixedproducttitle__variation" :class="'is-' + tone"><span v-if="sign">{{ sign }}</span><span>{{ fmt(Math.abs(variation), 3) }}</span><span>{{ variationUnit }}</span></span>
            <span class="r4-fixedproducttitle__price"><span>{{ typeof price === 'string' ? price : fmt(price) }}</span><span class="r4-fixedproducttitle__currency">{{ symbol }}</span></span>
          </span>
          <span v-if="actions" class="r4-fixedproducttitle__cta">
            <ProductButton action="sell" size="medium" @click="$emit('cta', { action: 'sell' })" />
            <ProductButton action="buy" size="medium" @click="$emit('cta', { action: 'buy' })" />
          </span>
        </div>
      </div>
    </div>
    </Transition>
  `,
})
