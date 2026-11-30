// «Ficha de acción - B» (Jon, 2026-11-30): la ficha de acción con los últimos cambios del R4PageTitleProduct de Figma (8158:3676): importe y variación en Bold y precio objetivo en la línea de «Actualizado».
// Es la misma pantalla que FichaAccion (que se deja tal cual) con `titleDesign="b"`: lo demás (Facilitador, Resumen, gráfico…) es idéntico.
import { defineComponent, h } from '../../vendor/vue.esm-browser.prod.js'
import FichaAccion from './FichaAccion.js'

export default defineComponent({
  name: 'FichaAccionB',
  render() { return h(FichaAccion, { titleDesign: 'b' }) },
})
