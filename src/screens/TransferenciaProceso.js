// Pantalla (Flujo A+B, happy path, desktop): proceso de TRANSFERENCIA en la web. Capturas de Jon (flujo actual de r4.com) adaptadas a componentes R4, más la pantalla nueva «Validación».
// Pasos: 1 Elegir cuenta de origen · 2 Destinatario · 3 Confirmar transferencia · 4 Validación (en el móvil) · 5 Resultado.
// Anatomía: «Estructura de Procesos» (Confluence 3497656350): TemplateProcess (gris, Menu type=process con R4ProgressBar fijo, sin Footer) → R4Banda layout="6" → R4PageTitleProcess + contenido (plantilla por tipo de dato) + acciones.
//   Plantillas: «Elegir cuenta» (sin Continuar: al elegir se avanza) · «IBAN» · «Resumen» (R4ListDetail) · «Resultado» (R4Result; sin «volver atrás»).
// Elegir cuenta: «Continuar» solo aparece si ya hay una cuenta elegida (al volver atrás desde un paso posterior; Jon, 2026-12-11); la primera vez no hay botón y al elegir se avanza.
// Elegir cuenta: por decisión de Jon (2026-12-11) NO es R4CardAccount sino R4InputRadio type=buttonWithDescription (Figma 10132:3615), con las cuentas no operativas deshabilitadas y su motivo.
// Validación: el proceso se detiene hasta que el usuario valide la operación en la APP del dispositivo vinculado (segundo prototipo, aún sin construir). Contrato con ese prototipo (mismo origen):
//   · Al entrar en «Validación», esta pantalla guarda la operación pendiente en localStorage (`r4-transferencia-pendiente`) y la anuncia por BroadcastChannel (`r4-transferencia`, { tipo: 'pendiente', operacion }).
//   · Cuando el canal recibe { tipo: 'validada' } (o el Facilitador activa «Validación hecha en la app»), la página se refresca con un R4Spinner y carga el paso siguiente.
// Facilitador (herramienta del prototipo): simular la validación y rellenar datos de ejemplo del destinatario (?validada=1, ?ejemplo=1). Se oculta con ?f=0.
// Navegación: cada paso es una entrada del historial (#origen, #destinatario, #confirmar, #validacion, #resultado); «volver» del Menu y del navegador retroceden. Datos de ejemplo (prototipo): cuentas, IBAN reconocido, importe y comisión; el importe y el concepto no tienen paso en las capturas.
import { defineComponent, reactive, ref, computed, watch, nextTick, onMounted, onBeforeUnmount } from '../../vendor/vue.esm-browser.prod.js'
import TemplateProcess from '../templates/TemplateProcess.js'
import Menu from '../components/pendientes/Menu.js'
import R4Banda from '../components/pendientes/R4Banda.js'
import R4PageTitleProcess from '../components/pendientes/R4PageTitleProcess.js'
import R4Stack from '../components/pendientes/R4Stack.js'
import R4InputRadio from '../components/pendientes/R4InputRadio.js'
import R4SegmentedControls from '../components/pendientes/R4SegmentedControls.js'
import R4InputText from '../components/pendientes/R4InputText.js'
import R4InputIban from '../components/pendientes/R4InputIban.js'
import R4InputCheckbox from '../components/pendientes/R4InputCheckbox.js'
import R4ListDetail from '../components/pendientes/R4ListDetail.js'
import R4Steps from '../components/pendientes/R4Steps.js'
import R4Accordion from '../components/pendientes/R4Accordion.js'
import R4Spinner from '../components/pendientes/R4Spinner.js'
import R4Result from '../components/pendientes/R4Result.js'
import R4Button from '../components/pendientes/R4Button.js'
import R4Link from '../components/pendientes/R4Link.js'
import Facilitador, { valoresPorDefecto } from '../components/prototipo/Facilitador.js'

const PASOS = ['origen', 'destinatario', 'confirmar', 'validacion', 'resultado']
const CANAL = 'r4-transferencia'
const CLAVE_PENDIENTE = 'r4-transferencia-pendiente'

// Datos de ejemplo (prototipo): vendrían de backend. Cuentas de las capturas; las gestionadas no permiten transferencias.
const CUENTAS = [
  { value: 'familiar', label: 'Familiar', iban: 'ES50 0083 0001 1900 8027 0000', rol: 'Titular', saldo: '1.837.215,46 € | 50.000,00 $' },
  { value: 'easy', label: 'Cartera Easy Dinámica', iban: 'ES66 0083 0001 1800 3951 8218', rol: 'Titular', saldo: '0,00 €', motivo: 'No puedes realizar transferencias con esta cuenta.' },
  { value: 'perfilada', label: 'Cartera Perfilada Moderada', iban: 'ES23 0083 0001 1200 3951 8219', rol: 'Titular', saldo: '0,00 €', motivo: 'No puedes realizar transferencias con esta cuenta.' },
]
const OPCIONES_CUENTA = CUENTAS.map((c) => ({ value: c.value, label: c.label, description: `${c.iban}\n${c.rol}\n${c.saldo}`, disabled: !!c.motivo, reason: c.motivo }))
// Entidades reconocidas por el código del IBAN (R4InputIban, Confluence: «si se reconoce código de entidad: nombre de la entidad»). Ejemplo: solo Renta 4.
const ENTIDADES = { '0083': 'Renta 4 Banco, S.A.' }
const EJEMPLO = { nombre: 'JUAN', iban: 'ES66 0083 0001 1000 3942 0155' }
const IMPORTE = '10,00 €' // ejemplo: no hay paso de importe en las capturas
const COMISION = '0,00 €'

const limpiarIban = (v) => v.replace(/\s/g, '').toUpperCase()
const formatoIban = (v) => limpiarIban(v).replace(/(.{4})/g, '$1 ').trim()
const IBAN_RE = /^[A-Z]{2}\d{2}[A-Z0-9]{11,30}$/
const entidadDe = (v) => { const i = limpiarIban(v); return IBAN_RE.test(i) && i.startsWith('ES') ? ENTIDADES[i.slice(4, 8)] : undefined }

const FACILITADOR = [
  { label: 'Validación en la app', controls: [{ id: 'validada', type: 'switch', label: 'Validación hecha en la app', default: false }] },
  { label: 'Datos', controls: [{ id: 'ejemplo', type: 'switch', label: 'Destinatario de ejemplo', default: false }] },
]

const Content = defineComponent({
  name: 'TransferenciaProcesoContent',
  components: { R4Banda, R4PageTitleProcess, R4Stack, R4InputRadio, R4SegmentedControls, R4InputText, R4InputIban, R4InputCheckbox, R4ListDetail, R4Steps, R4Accordion, R4Spinner, R4Result, R4Button, R4Link },
  props: {
    paso: { type: String, required: true },
    estado: { type: Object, required: true },
    validando: { type: Boolean, default: false },
  },
  emits: ['avanzar', 'ir', 'cerrar'],
  setup(props, { emit }) {
    const errores = reactive({ nombre: '', iban: '' })
    const cuentaSel = computed(() => CUENTAS.find((c) => c.value === props.estado.cuenta))
    const entidad = computed(() => entidadDe(props.estado.iban))

    const validarNombre = () => { errores.nombre = props.estado.nombre.trim() ? '' : 'Es obligatorio' }
    const validarIban = () => {
      const i = limpiarIban(props.estado.iban)
      errores.iban = !i ? 'Es obligatorio' : !IBAN_RE.test(i) ? 'Formato incorrecto' : ''
    }
    const continuarDestinatario = () => {
      validarNombre(); validarIban()
      if (!errores.nombre && !errores.iban) emit('avanzar', 'confirmar')
    }
    const ibanCaption = computed(() => errores.iban || entidad.value)
    const ibanStatus = computed(() => (errores.iban ? 'Error' : entidad.value ? 'Success' : 'Default'))

    const elegirCuenta = (v) => { props.estado.cuenta = v; emit('avanzar', 'destinatario') }

    const resumen = computed(() => [
      { concept: 'Cuenta origen', value: `${cuentaSel.value?.label}\n${cuentaSel.value?.iban}`, action: { icon: 'ic-edit', label: 'Modificar cuenta de origen' }, paso: 'origen' },
      { concept: 'Destinatario', value: [props.estado.nombre.trim(), formatoIban(props.estado.iban), entidad.value].filter(Boolean).join('\n'), action: { icon: 'ic-edit', label: 'Modificar destinatario' }, paso: 'destinatario' },
      { concept: 'Tipo de transferencia', value: 'Estándar' },
      { concept: 'Importe y concepto', value: IMPORTE },
      { concept: 'Comisión', value: COMISION },
    ])
    const onAccion = (item) => emit('ir', item.paso)

    const pasosValidacion = [
      { title: 'Te hemos enviado una notificación al móvil', description: 'Acepta la notificación en el móvil que tienes vinculado. Recuerda que debes tener activas las notificaciones para que Renta 4 pueda enviártelas.' },
      { title: 'Valida la operación con tu clave o con tu huella / Face ID', description: 'Al introducir tu clave o utilizar tu huella / Face ID en la app, confirmarás la operación que estás realizando.' },
    ]
    const ayuda = [{ id: 'sin-notificacion', title: '¿No has recibido la notificación?', content: 'Comprueba que tienes la app de Renta 4 instalada en tu dispositivo vinculado y que las notificaciones están activadas. Abre la app: la operación pendiente de validar aparecerá al entrar.' }]

    return {
      PASOS, OPCIONES_CUENTA, errores, validarNombre, validarIban, continuarDestinatario, ibanCaption, ibanStatus, elegirCuenta,
      resumen, onAccion, pasosValidacion, ayuda,
      tiposDestinatario: [{ label: 'Nuevo', value: 'nuevo' }, { label: 'Contactos', value: 'contactos', disabled: true }, { label: 'Reutilizar', value: 'reutilizar', disabled: true }, { label: 'Tus cuentas', value: 'cuentas', disabled: true }],
      conSinIban: [{ label: 'Con IBAN', value: 'con' }, { label: 'Sin IBAN', value: 'sin', disabled: true }],
      guardarOpciones: [{ value: 'guardar', label: 'Guardar contacto' }],
    }
  },
  // Orden del DOM = orden de lectura = orden de foco: título → contenido → acciones. Un R4Banda por paso (una Banda = un layout).
  template: `
    <R4Banda v-if="paso === 'origen'" layout="6">
      <div class="transf__col"><R4PageTitleProcess title="Elige la cuenta de origen" /></div>
      <div class="transf__col">
        <R4InputRadio type="buttonWithDescription" aria-label="Cuenta de origen" :options="OPCIONES_CUENTA" :selected-value="estado.cuenta" @change="elegirCuenta" />
      </div>
      <div v-if="estado.cuenta" class="transf__col"><R4Button text="Continuar" width="full-width" @click="$emit('avanzar', 'destinatario')" /></div>
    </R4Banda>

    <R4Banda v-else-if="paso === 'destinatario'" layout="6">
      <div class="transf__col"><R4PageTitleProcess title="Indica el destinatario" /></div>
      <form class="transf__col" novalidate @submit.prevent="continuarDestinatario">
        <R4Stack direction="vertical" gap="md">
          <div class="transf__segmentados">
            <R4SegmentedControls layout="auto" size="small" aria-label="Tipo de destinatario" :items="tiposDestinatario" selected-value="nuevo" />
            <R4SegmentedControls layout="auto" size="small" aria-label="Datos del destinatario" :items="conSinIban" selected-value="con" />
          </div>
          <R4InputText v-model="estado.nombre" label="Nombre del beneficiario" placeholder="Beneficiario" required autocomplete="off"
                       :status="errores.nombre ? 'Error' : 'Default'" :caption="errores.nombre || undefined" @blur="validarNombre" />
          <R4InputIban v-model="estado.iban" required :status="ibanStatus" :caption="ibanCaption" @blur="validarIban" />
          <R4InputCheckbox v-model="estado.guardar" :options="guardarOpciones" />
        </R4Stack>
      </form>
      <div class="transf__col"><R4Button text="Continuar" width="full-width" @click="continuarDestinatario" /></div>
    </R4Banda>

    <R4Banda v-else-if="paso === 'confirmar'" layout="6">
      <div class="transf__col"><R4PageTitleProcess title="Confirmar transferencia" /></div>
      <div class="transf__col transf__resumen">
        <div class="transf__resumen--large"><R4ListDetail size="large" orientation="vertical" aria-label="Resumen de la transferencia" :items="resumen" @action="onAccion" /></div>
        <div class="transf__resumen--medium"><R4ListDetail size="medium" orientation="vertical" aria-label="Resumen de la transferencia" :items="resumen" @action="onAccion" /></div>
      </div>
      <div class="transf__col"><R4Button text="Confirmar transferencia" width="full-width" @click="$emit('avanzar', 'validacion')" /></div>
    </R4Banda>

    <R4Banda v-else-if="paso === 'validacion' && validando" layout="6">
      <div class="transf__col transf__espera"><R4Spinner size="large" label="Validando la operación…" /></div>
    </R4Banda>

    <R4Banda v-else-if="paso === 'validacion'" layout="6">
      <div class="transf__col"><R4PageTitleProcess title="Valida la operación desde tu móvil" description="Tu seguridad es lo más importante. Para realizar esta operación te identificaremos a través de tu dispositivo vinculado." /></div>
      <div class="transf__col">
        <R4Stack direction="vertical" gap="md">
          <R4Steps size="medium" :steps="pasosValidacion" />
          <R4Accordion size="small" :items="ayuda" />
        </R4Stack>
      </div>
    </R4Banda>

    <R4Banda v-else layout="6">
      <div class="transf__col">
        <R4Result status="success" title="Has enviado la transferencia" text="La orden se ha guardado correctamente.">
          <R4Button text="Cerrar" width="full-width" @click="$emit('cerrar')" />
          <R4Button type="secondary" text="Descargar justificante" width="full-width" />
          <div class="transf__resultado-link"><R4Link href="#" size="medium">Enviar por email</R4Link></div>
        </R4Result>
      </div>
    </R4Banda>
  `,
})

export default defineComponent({
  name: 'TransferenciaProceso',
  components: { TemplateProcess, Menu, Content, Facilitador },
  setup() {
    const caso = ref(valoresPorDefecto(FACILITADOR))
    const estado = reactive({ cuenta: undefined, nombre: '', iban: '', guardar: [] })
    const aplicarEjemplo = () => { estado.cuenta ??= 'familiar'; estado.nombre ||= EJEMPLO.nombre; estado.iban ||= EJEMPLO.iban }
    if (caso.value.ejemplo) aplicarEjemplo()

    const completoHasta = (paso) => {
      const i = PASOS.indexOf(paso)
      if (i >= 1 && !estado.cuenta) return false
      if (i >= 2 && !(estado.nombre.trim() && IBAN_RE.test(limpiarIban(estado.iban)))) return false
      return true
    }
    const desdeHash = () => { const p = location.hash.slice(1); return PASOS.includes(p) && completoHasta(p) ? p : 'origen' }
    const paso = ref(desdeHash())
    history.replaceState(null, '', location.pathname + location.search + '#' + paso.value)
    const validando = ref(false)
    let canal, temporizador

    const ir = (p, push = true) => {
      clearTimeout(temporizador); validando.value = false
      paso.value = p
      if (push) history.pushState(null, '', location.pathname + location.search + '#' + p)
    }
    const volver = () => { if (PASOS.indexOf(paso.value) > 0) history.back(); else location.href = '../' }
    const cerrar = () => { location.href = '../' }
    const onPop = () => { clearTimeout(temporizador); validando.value = false; paso.value = desdeHash() }

    const operacion = () => ({ importe: IMPORTE, destinatario: estado.nombre.trim(), iban: formatoIban(estado.iban), cuenta: CUENTAS.find((c) => c.value === estado.cuenta)?.label })
    // Validación hecha en la app → spinner → paso siguiente
    const validada = () => {
      if (paso.value !== 'validacion' || validando.value) return
      validando.value = true
      temporizador = setTimeout(() => { localStorage.removeItem(CLAVE_PENDIENTE); ir('resultado') }, 1800)
    }
    watch(paso, async (p) => {
      if (p === 'validacion') {
        const op = operacion()
        try { localStorage.setItem(CLAVE_PENDIENTE, JSON.stringify(op)) } catch (e) { /* sin almacenamiento */ }
        canal?.postMessage({ tipo: 'pendiente', operacion: op })
        if (caso.value.validada) validada()
      }
      await nextTick()
      window.scrollTo(0, 0)
      const h1 = document.querySelector('.template-process__main h1')
      if (h1) { h1.setAttribute('tabindex', '-1'); h1.focus({ preventScroll: true }) }
    })
    watch(() => caso.value.validada, (v) => { if (v) validada() })
    watch(() => caso.value.ejemplo, (v) => { if (v) aplicarEjemplo() })

    onMounted(() => {
      window.addEventListener('popstate', onPop)
      if ('BroadcastChannel' in window) {
        canal = new BroadcastChannel(CANAL)
        canal.onmessage = (e) => { if (e.data?.tipo === 'validada') validada() }
      }
      if (paso.value === 'validacion') { try { localStorage.setItem(CLAVE_PENDIENTE, JSON.stringify(operacion())) } catch (e) { /* */ } }
    })
    onBeforeUnmount(() => { window.removeEventListener('popstate', onPop); canal?.close(); clearTimeout(temporizador) })

    return { FACILITADOR, caso, estado, paso, validando, ir, volver, cerrar, pasoNum: computed(() => PASOS.indexOf(paso.value) + 1), total: PASOS.length, facilitador: new URLSearchParams(location.search).get('f') !== '0' }
  },
  template: `
    <TemplateProcess>
      <template #header>
        <Menu type="process" process-title="Transferencias" :current-step="pasoNum" :total-steps="total" :show-back="paso !== 'resultado'" @back="volver" @close="cerrar" />
      </template>
      <Content :paso="paso" :estado="estado" :validando="validando" @avanzar="ir" @ir="ir" @cerrar="cerrar" />
      <Facilitador v-if="facilitador" v-model:values="caso" :groups="FACILITADOR" />
    </TemplateProcess>
  `,
})
