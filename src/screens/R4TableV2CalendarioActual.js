// «R4Table (v2) - calendario actual» (Jon, 2026-11-30): el prototipo R4Table (v2) con el selector de rango «Personalizado» hecho con los R4InputText datepicker actuales (calendario flotante al pulsar cada campo)
// en lugar del calendario siempre visible. «Desde» y «Hasta» ocupan el 100 % de su capa (popover o segundo panel del R4Sheet). Es la misma pantalla que R4TableV2 con `calendarioRango="estandar"`.
import { defineComponent, h } from '../../vendor/vue.esm-browser.prod.js'
import R4TableV2Prototipo from './R4TableV2.js'

export default defineComponent({
  name: 'R4TableV2CalendarioActual',
  render() { return h(R4TableV2Prototipo, { calendarioRango: 'estandar' }) },
})
