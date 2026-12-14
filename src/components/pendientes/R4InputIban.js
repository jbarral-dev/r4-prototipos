// PENDIENTE-IT: no oficial. Sustituir cuando exista en la librería Vue.
// Reconstrucción desde Figma (R4InputIban era VUE en el catálogo; en Figma es R4InputText Variant=IBAN, Primitivos 1.2 6023:2393; NO se ha leído a fondo esa variante: se reutiliza R4InputText). Confluence (R4InputIban, 2801270870, v11):
// «variación de Input Text»: label «IBAN», caption (formato incorrecto: «Formato incorrecto» · obligatorio y vacío: «Es obligatorio» · entidad reconocida: su nombre), icono derecho CloseCircle (error) / CheckCircle (entidad reconocida).
// La página tiene erratas (placeholder «Usuario») y una duda abierta sin resolver (formatear en grupos de 4 mientras se escribe): NO se formatea. Placeholder: el de las capturas de Jon («ES00 0000 0000 0000 0000 0000»).
// API = la de R4InputText (label, caption, required, status, placeholder, modelValue); la lógica de validación y de reconocimiento de entidad es de la pantalla, no del componente. Los atributos (aria-*, @blur…) pasan al <input>.
import { defineComponent } from '../../../vendor/vue.esm-browser.prod.js'
import R4InputText from './R4InputText.js'

export default defineComponent({
  name: 'R4InputIban',
  components: { R4InputText },
  inheritAttrs: false,
  props: {
    modelValue: { type: String, default: '' },
    label: { type: String, default: 'IBAN' },
    caption: { type: String, default: undefined },
    required: { type: Boolean, default: false },
    status: { type: String, default: 'Default' },
    placeholder: { type: String, default: 'ES00 0000 0000 0000 0000 0000' },
  },
  emits: ['update:modelValue'],
  template: `
    <R4InputText v-bind="$attrs" autocomplete="off" autocapitalize="characters" spellcheck="false" :model-value="modelValue" :label="label" :caption="caption"
                 :required="required" :status="status" :placeholder="placeholder" @update:model-value="$emit('update:modelValue', $event)" />
  `,
})
