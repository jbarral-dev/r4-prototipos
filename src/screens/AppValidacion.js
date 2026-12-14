// PENDIENTE-IT: prototipo, no oficial. Pantalla «Validación de la operación en la app» (móvil). Complementa a TransferenciaProceso (web):
// esa pantalla guarda la operación pendiente en localStorage (`r4-transferencia-pendiente`) y la anuncia por BroadcastChannel (`r4-transferencia`);
// esta, al validar, emite { tipo: 'validada' } por el mismo canal y la web continúa (spinner → resultado). Mismo origen (misma pestaña del navegador u otra).
// Pasos: 1 Bloqueo del SO (simulado) con push «Tienes que validar una operación» → 2 Resumen en la app (R4Notification de seguridad, Firmar con huella / Cancelar; sin fallback)
//   → 3 Diálogo biométrico nativo del sistema (SIMULADO: no es del Design System) → 4 R4Result «Operación validada».
// El SO simulado (bloqueo, push, diálogo biométrico) NO es del Design System: se pinta con tokens neutros de Foundations y está rotulado en el CSS.
import { defineComponent, ref, computed, onMounted, onBeforeUnmount } from '../../vendor/vue.esm-browser.prod.js'
import Icon from '../icons/_Icon.js'
import R4BrandTypes from '../components/pendientes/R4BrandTypes.js'
import R4Banda from '../components/pendientes/R4Banda.js'
import R4PageTitleProcess from '../components/pendientes/R4PageTitleProcess.js'
import R4Stack from '../components/pendientes/R4Stack.js'
import R4ListDetail from '../components/pendientes/R4ListDetail.js'
import R4Notification from '../components/pendientes/R4Notification.js'
import R4Button from '../components/pendientes/R4Button.js'
import R4Result from '../components/pendientes/R4Result.js'

const CLAVE = 'r4-transferencia-pendiente'
const CANAL = 'r4-transferencia'
// Datos de ejemplo si no hay operación pendiente guardada por la web
const EJEMPLO = { importe: '10,00 €', destinatario: 'JUAN', iban: 'ES66 0083 0001 1000 3942 0155', cuenta: 'Familiar' }

const leerOperacion = () => { try { return JSON.parse(localStorage.getItem(CLAVE)) || EJEMPLO } catch { return EJEMPLO } }
const DIAS = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado']
const MESES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre']

export default defineComponent({
  name: 'AppValidacion',
  components: { Icon, R4BrandTypes, R4Banda, R4PageTitleProcess, R4Stack, R4ListDetail, R4Notification, R4Button, R4Result },
  setup() {
    const pantalla = ref('bloqueo') // bloqueo | resumen | resultado | cancelada
    const push = ref(false)
    const biometria = ref(null) // null | 'esperando' | 'ok'
    const operacion = ref(leerOperacion())
    const ahora = new Date()
    const hora = `${ahora.getHours()}:${String(ahora.getMinutes()).padStart(2, '0')}`
    const fecha = `${DIAS[ahora.getDay()]}, ${ahora.getDate()} de ${MESES[ahora.getMonth()]}`
    let canal, t1, t2

    const items = computed(() => [
      { concept: 'Tipo de operación', value: 'Transferencia estándar' },
      { concept: 'Cuenta origen', value: `${operacion.value.cuenta}` },
      { concept: 'Destinatario', value: `${operacion.value.destinatario}\n${operacion.value.iban}` },
      { concept: 'Importe', value: operacion.value.importe },
    ])

    const abrirApp = () => { operacion.value = leerOperacion(); pantalla.value = 'resumen' }
    const firmar = () => { biometria.value = 'esperando' }
    const cancelarBiometria = () => { biometria.value = null }
    // Tocar el sensor = lectura positiva (happy path)
    const tocarSensor = () => {
      if (biometria.value !== 'esperando') return
      biometria.value = 'ok'
      t2 = setTimeout(() => {
        biometria.value = null
        pantalla.value = 'resultado'
        try { localStorage.removeItem(CLAVE) } catch {}
        canal?.postMessage({ tipo: 'validada' })
      }, 900)
    }
    const cancelarOperacion = () => { pantalla.value = 'cancelada' }
    const reiniciar = () => { biometria.value = null; push.value = false; pantalla.value = 'bloqueo'; t1 = setTimeout(() => (push.value = true), 1500) }

    onMounted(() => {
      if ('BroadcastChannel' in window) {
        canal = new BroadcastChannel(CANAL)
        canal.onmessage = (e) => { if (e.data?.tipo === 'pendiente') operacion.value = e.data.operacion }
      }
      t1 = setTimeout(() => (push.value = true), 1500)
    })
    onBeforeUnmount(() => { clearTimeout(t1); clearTimeout(t2); canal?.close() })

    return { pantalla, push, biometria, operacion, hora, fecha, items, abrirApp, firmar, cancelarBiometria, tocarSensor, cancelarOperacion, reiniciar }
  },
  template: `
    <div class="appv">
      <div class="appv__telefono r4-layout-modes">
        <!-- 1 · Pantalla de bloqueo del SO (simulada) -->
        <section v-if="pantalla === 'bloqueo'" class="appv-so" aria-label="Pantalla de bloqueo del móvil (simulada)">
          <p class="appv-so__fecha">{{ fecha }}</p>
          <p class="appv-so__hora">{{ hora }}</p>
          <transition name="appv-push">
            <button v-if="push" type="button" class="appv-so__push" @click="abrirApp">
              <span class="appv-so__push-icono" aria-hidden="true"><R4BrandTypes theme="Light" variant="Red" content="Isotype" /></span>
              <span class="appv-so__push-textos">
                <span class="appv-so__push-app">Renta 4 Banco <span class="appv-so__push-ahora">· ahora</span></span>
                <span class="appv-so__push-titulo">Tienes que validar una operación</span>
              </span>
            </button>
          </transition>
        </section>

        <!-- 2 · App de Renta 4 -->
        <div v-else class="appv-app">
          <header class="appv-app__header"><span class="appv-app__logo"><R4BrandTypes /></span></header>
          <main class="appv-app__main">
            <R4Banda v-if="pantalla === 'resumen'" layout="4">
              <R4Stack direction="vertical" gap="lg">
                <R4PageTitleProcess title="Valida la operación" description="Revisa los datos y firma con tu huella para confirmar la transferencia." />
                <R4Notification type="info" :dismissible="false" title="Comprueba que la operación es tuya" text="Renta 4 nunca te pedirá que valides una operación que no hayas iniciado tú. Si no la reconoces, cancela." />
                <R4ListDetail size="medium" orientation="vertical" aria-label="Resumen de la operación" :items="items" class="appv__resumen" />
                <R4Stack direction="vertical" gap="sm">
                  <R4Button icon="ic-fingerprint" text="Firma con biometría" width="full-width" @click="firmar" />
                  <R4Button type="secondary" text="Cancelar" width="full-width" @click="cancelarOperacion" />
                </R4Stack>
              </R4Stack>
            </R4Banda>
            <R4Banda v-else-if="pantalla === 'resultado'" layout="4">
              <R4Result status="success" title="Operación validada" text="Ya puedes volver al proceso o a la web en la que estabas para continuar." />
            </R4Banda>
            <R4Banda v-else layout="4">
              <R4Result status="info" title="Has cancelado la operación" text="No se ha validado nada. Vuelve al proceso o a la web en la que estabas.">
                <R4Button type="secondary" text="Volver a la notificación" width="full-width" @click="reiniciar" />
              </R4Result>
            </R4Banda>
          </main>
        </div>

        <!-- 3 · Diálogo biométrico nativo del SO (simulado) -->
        <div v-if="biometria" class="appv-bio" role="dialog" aria-modal="true" aria-labelledby="appv-bio-titulo">
          <div class="appv-bio__hoja">
            <p id="appv-bio-titulo" class="appv-bio__titulo">Renta 4 Banco</p>
            <p class="appv-bio__sub">Valida la operación</p>
            <p class="appv-bio__desc">Confirma tu identidad con la huella dactilar</p>
            <button type="button" class="appv-bio__sensor" :class="{ 'appv-bio__sensor--ok': biometria === 'ok' }" :aria-label="biometria === 'ok' ? 'Huella reconocida' : 'Tocar el sensor de huellas'" @click="tocarSensor">
              <Icon :name="biometria === 'ok' ? 'check' : 'ic-fingerprint'" />
            </button>
            <p class="appv-bio__estado" role="status">{{ biometria === 'ok' ? 'Huella reconocida' : 'Toca el sensor de huellas' }}</p>
            <button v-if="biometria !== 'ok'" type="button" class="appv-bio__cancelar" @click="cancelarBiometria">Cancelar</button>
          </div>
        </div>
      </div>
    </div>
  `,
})
