// PENDIENTE-IT: no oficial. Sustituir cuando exista en la librería Vue.
// Reconstrucción desde Figma (era VUE en el catálogo). API = tabla "API componente" de Confluence (R4InputRadio, 2819883025; «API propuesta para Vue.js. Validar con IT»):
// type (default | button | buttonWithDescription), orientation (vertical | horizontal), label, caption, captionStatus (default | error), options [{ label, value, description?, disabled? }], selectedValue, required.
// Figma: R4InputRadio = _Input Label/Default + _Radio Button Group (de `_Radio Button`) + _Input Caption. Evento `change` (value) = analítica «R4InputRadio/Change» de la doc.
// Reconstruido: type=button, orientation=vertical, estados de cada opción (Inactive/Active × Default/Hover/Focused/Pressed/Disabled), captionStatus default y error (aria-describedby + aria-invalid).
// type=default (radio sencillo; leído en Figma 516:45906 y _Radio 13243:3775-3796): 24 px, trazo 2 px y punto central de 16; hover border/medium · seleccionado border/inverse · foco con sombra de input; texto body/l, gap 8.
// type=buttonWithDescription (Jon, 2026-12-11; leído en Figma 10132:3615 y _Radio Button With Description 10104:6006: Default/Hover/Focused/Pressed/Disabled × Inactive/Active): como type=button, con `description` bajo el título y un IconBlock opcional (círculo de 32, fondo feedback/info/bg, glifo de 16; `icon` = nombre del icono; sin él no se pinta,
//   showIcon=false en Figma). Seleccionada: trazo de 2 + check a la derecha, centrado. Disabled: IconBlock en surface/subtle y textos text/disabled. Título body/m Bold (Figma: body/l; se aplica la decisión de Jon de medium en todos los radios) y descripción body/m en text/subdued.
//   EXTRAS (no están en la API de Confluence; propuesta a validar con IT): `reason` en una opción = motivo por el que está deshabilitada, bajo la tarjeta en feedback/error/text con icono de información (patrón «Elegir cuenta» de Páginas de Procesos: «deshabilitadas y con el motivo»; Figma R4CardAccount disabled 5162:640); y `\n` en `description` = salto de línea.
// NO reconstruido (no leído): orientation=horizontal.
// Accesibilidad según la doc: fieldset + legend con role=radiogroup; <input type=radio> nativo con `name` compartido (un solo stop de Tab; flechas mueven el foco Y seleccionan: roving tabindex nativo).
// Discrepancia de Figma: _Radio Button mezcla tokens de generación antigua (Space/Padding/*, Space/Margin/*) con los nuevos; se usan sus equivalentes de la escala nueva (spacing-3 = 12, spacing-5 = 20, spacing-2 = 8, spacing-1 = 4).
import { defineComponent, computed } from '../../../vendor/vue.esm-browser.prod.js'
import Icon from '../../icons/_Icon.js'

let uid = 0

export default defineComponent({
  name: 'R4InputRadio',
  components: { Icon },
  props: {
    options: { type: Array, required: true },
    selectedValue: { type: String, default: undefined },
    label: { type: String, default: undefined },
    caption: { type: String, default: undefined },
    required: { type: Boolean, default: false },
    type: { type: String, default: 'button', validator: (v) => ['button', 'default', 'buttonWithDescription'].includes(v) },
    orientation: { type: String, default: 'vertical', validator: (v) => v === 'vertical' },
    captionStatus: { type: String, default: 'default', validator: (v) => ['default', 'error'].includes(v) },
  },
  emits: ['change'],
  setup(props, { emit }) {
    const id = `r4-input-radio-${++uid}`
    const classes = computed(() => ['r4-input-radio', `r4-input-radio--${props.captionStatus}`, `r4-input-radio--type-${props.type}`])
    const onChange = (value) => { if (value !== props.selectedValue) emit('change', value) }
    return { id, classes, onChange }
  },
  template: `
    <fieldset :class="classes" role="radiogroup" :aria-describedby="caption ? id + '-caption' : undefined" :aria-invalid="captionStatus === 'error' ? 'true' : undefined" :aria-required="required ? 'true' : undefined">
      <legend v-if="label" class="r4-input-radio__legend">
        <span class="r4-input-radio__legend-text">{{ label }}</span>
        <span v-if="!required" class="r4-input-radio__optional">(opcional)</span>
      </legend>
      <div class="r4-input-radio__group">
        <div v-for="(option, i) in options" :key="option.value" class="r4-input-radio__item">
          <label class="r4-input-radio__option" :class="{ 'r4-input-radio__option--disabled': option.disabled }">
            <input class="r4-input-radio__input" type="radio" :name="id" :value="option.value" :checked="option.value === selectedValue" :disabled="option.disabled"
                   :aria-describedby="option.reason ? id + '-reason-' + i : undefined" @change="onChange(option.value)" />
            <template v-if="type === 'buttonWithDescription'">
              <span v-if="option.icon" class="r4-input-radio__icon-block" aria-hidden="true"><Icon :name="option.icon" /></span>
              <span class="r4-input-radio__content">
                <span class="r4-input-radio__title">{{ option.label }}</span>
                <span v-if="option.description" class="r4-input-radio__description">{{ option.description }}</span>
              </span>
            </template>
            <span v-else class="r4-input-radio__text">{{ option.label }}</span>
            <Icon v-if="type !== 'default'" class="r4-input-radio__check" name="check" aria-hidden="true" />
          </label>
          <p v-if="option.reason" :id="id + '-reason-' + i" class="r4-input-radio__reason"><Icon name="ic-info-circle" aria-hidden="true" /><span>{{ option.reason }}</span></p>
        </div>
      </div>
      <p v-if="caption" :id="id + '-caption'" class="r4-input-radio__caption">{{ caption }}</p>
    </fieldset>
  `,
})
