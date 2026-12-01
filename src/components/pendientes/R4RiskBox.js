// PENDIENTE-IT: no oficial. Sustituir cuando exista en la librería Vue.
// Reconstrucción desde Figma de R4RiskBox (Específicos 1.0, component set 3847:1419; leído entero con use_figma el 2026-12-01; era VUE+AEM en el catálogo). API = tabla «API componente» de Confluence (R4RiskBox, 3879993346, leída en vivo el 2026-12-01): riskLevel (obligatorio, 1-7) y maxRisk (por defecto 7).
// Se usa en las fichas de producto que NO son acciones (fondo, plan, ETF, CFD, futuro…): la acción lleva `_RiskBox` («6 / 6»). Figma: la ficha desktop monta aquí la instancia `device=mobile, type=compact` (424 de ancho).
// Reconstruido: type=compact con las medidas de device=mobile (padding 12, gap 12): fila «← Menor riesgo ···· Mayor riesgo →» (Open Sans Regular 12/16) y escala _RiskIndicator size=Small de 7 casillas de 20 de alto (gap 2, reparto igual,
//   número Open Sans Regular 14/20); la casilla del nivel (_RiskItemIndicator State=Select) en surface/inverse con el número en text/on-inverse; el resto en surface/muted con text/default. Fondo surface/default y borde border/default de 1 px.
//   La línea de puntos (4 · 4, 1 px, border/inverse) y las flechas (vectores 12 de ancho) son los de Figma.
// NO reconstruido: type=extended (disclaimer + textos «Potencialmente menor/mayor rendimiento» + nota «La categoría '1' no significa que esté libre de riesgo»), device=desktop (padding 20, casillas de 42 y número 18/26;
//   ninguna ficha lo usa) y _RiskIndicator Large/Medium. `device` no existe en código (CSS por contenedor).
// Discrepancias: (1) Confluence documenta solo `device` (Desktop | Mobile) y Figma tiene además `type` (compact | extended): la doc está desactualizada. (2) Con maxRisk 6 se pintan solo 6 casillas (Figma siempre dibuja 7).
// Accesibilidad (Confluence): <section aria-label="Indicador de riesgo">; la escala es role="img" con aria-label «Nivel de riesgo: N de M» (el nivel no se comunica solo por color) y sin foco; los textos de los extremos son <p>.
//   Orden de lectura: «Menor riesgo» → escala → «Mayor riesgo». Aquí el orden del DOM es ese; la fila de extremos se pinta encima con CSS.
import { defineComponent, computed } from '../../../vendor/vue.esm-browser.prod.js'

export default defineComponent({
  name: 'R4RiskBox',
  props: {
    riskLevel: { type: Number, required: true },
    maxRisk: { type: Number, default: 7 },
  },
  setup(props) { return { levels: computed(() => Array.from({ length: props.maxRisk }, (_, i) => i + 1)) } },
  template: `
    <section class="r4-risk" aria-label="Indicador de riesgo">
      <p class="r4-risk__end r4-risk__end--low">
        <svg class="r4-risk__arrow" width="13" height="6" viewBox="0 0 13 6" fill="none" aria-hidden="true" focusable="false"><path d="M12 3.38675H12.5V2.38675H12V2.88675V3.38675ZM4.5 2.88675V3.38675H12V2.88675V2.38675H4.5V2.88675ZM0 2.88675L5 5.7735V-2.14577e-06L0 2.88675Z" fill="currentColor"/></svg>
        <span>Menor riesgo</span>
      </p>
      <div class="r4-risk__scale" role="img" :aria-label="'Nivel de riesgo: ' + riskLevel + ' de ' + maxRisk">
        <span v-for="n in levels" :key="n" class="r4-risk__item" :class="{ 'is-selected': n === riskLevel }" aria-hidden="true">{{ n }}</span>
      </div>
      <i class="r4-risk__line" aria-hidden="true"></i>
      <p class="r4-risk__end r4-risk__end--high">
        <span>Mayor riesgo</span>
        <svg class="r4-risk__arrow" width="13" height="6" viewBox="0 0 13 6" fill="none" aria-hidden="true" focusable="false"><path d="M0.5 2.38675H0V3.38675H0.5V2.88675V2.38675ZM0.5 2.88675V3.38675H8V2.88675V2.38675H0.5V2.88675ZM12.5 2.88675L7.5 -2.14577e-06V5.7735L12.5 2.88675Z" fill="currentColor"/></svg>
      </p>
    </section>
  `,
})
