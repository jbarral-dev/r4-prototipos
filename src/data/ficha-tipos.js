// DATOS DE EJEMPLO (prototipo) para el bloque «Tipo de producto» del panel Facilitador: la CABECERA (R4PageTitleProduct) de cada tipo de producto que aparece en el Figma "Proyectos - Fichas de Productos"
// (páginas «Acciones y sus Derivados (Desktop)» y «Resto de productos (Desktop)»). Los textos, precios, mercados y migas salen de esos frames; lo marcado con «(inventado)» no estaba en el diseño.
// De momento solo cambia la cabecera: el contenido de la ficha (gráfico, resumen, productos relacionados…) sigue siendo el de la acción.
// `producto: null` = usa los datos de la propia pantalla (la acción IBERDROLA). El resto lleva el mismo menú de acciones secundarias (MENU). Los precios van como texto ya formateado porque cada tipo muestra los decimales que dice el Figma.
// Logos: componentes de Figma exportados a src/assets/logos con exportAsync (los de IBERDROLA, Bitcoin, la bandera de España y Audasa ya estaban; Amundi, Robeco, BME, Renta 4 Gestora y Letras del Tesoro se exportaron el 2026-11-29).
const logo = (f) => new URL('../assets/logos/' + f, import.meta.url).href

const MENU = [{ label: 'Comparar', icon: 'ic-balance-scale', showLink: false }, { label: 'Configurar tiempo real', icon: 'ic-clock', showLink: false }]
const T17 = { updated: '17:40h' }
const D22 = { updatedDate: '22 sep 2026' }
const INVERTIR = { label: 'Invertir', href: '#' }
const ISIN_EJEMPLO = 'LU0123456789' // (inventado) ninguna referencia trae el ISIN real de este fondo

const base = (p) => ({ currency: 'EUR', secondaryActions: MENU, ...p })

export const TIPOS_PRODUCTO = [
  { id: 'accion', label: 'Acción', producto: null },
  {
    id: 'cfd', label: 'CFD',
    producto: base({ productName: 'CFD IBERDROLA', logoURL: logo('iso-ibe.svg'), meta1: 'Garantía: 20%', market: { name: 'BME' }, price: '20,49', variation: 0.74, ...T17,
      breadcrumbs: [INVERTIR, { label: 'Derivados', href: '#' }, { label: 'CFDs', href: '#' }, { label: 'CFD IBERDROLA' }] }),
  },
  {
    id: 'futuro', label: 'Futuro',
    producto: base({ productName: 'Futuro IBERDROLA', logoURL: logo('iso-ibe.svg'), meta1: 'Entregas', meta2: 'Mar 2027', market: { name: 'MEFF' }, price: '20,79', variation: 0, ...T17,
      breadcrumbs: [INVERTIR, { label: 'Derivados', href: '#' }, { label: 'Futuros', href: '#' }, { label: 'Futuro IBERDROLA' }] }),
  },
  {
    id: 'opcion', label: 'Opción',
    producto: base({ productName: 'Call IBERDROLA', logoURL: logo('iso-ibe.svg'), meta1: '21€', meta2: 'Mar 2028', market: { name: 'MEFF' }, price: '1,61', variation: 0, ...T17,
      breadcrumbs: [INVERTIR, { label: 'Derivados', href: '#' }, { label: 'Opciones', href: '#' }, { label: 'Call IBERDROLA' }] }),
  },
  {
    id: 'xrolling', label: 'xRolling',
    producto: base({ productName: 'USDJPY', logoURL: logo('logo-bme.svg'), meta1: 'Garantía: 8%', currency: 'USD', price: '158,31859', variation: 0, ...T17,
      breadcrumbs: [INVERTIR, { label: 'Derivados', href: '#' }, { label: 'xRolling', href: '#' }, { label: 'USDJPY' }] }),
  },
  {
    id: 'etf', label: 'ETF',
    producto: base({ productName: 'Amundi Blmbrg Equal Weight Cmd Exagr Etf', logoURL: logo('logo-amundi.svg'), market: { name: 'MILAN' }, price: '38,925', variation: 0.5, ...D22,
      breadcrumbs: [INVERTIR, { label: 'ETFs', href: '#' }, { label: 'Amundi Blmbrg Equal Weight Cmd Exagr Etf' }] }),
  },
  {
    id: 'fondo', label: 'Fondo',
    resumenGestora: { concept: 'Gestora', value: 'Robeco', link: { href: '#' } }, // fila 2.ª del Resumen (Jon, 2026-12-01): el valor es un enlace al listado de fondos de la gestora (destino de ejemplo)
    producto: base({ productName: 'Robeco Qi Global Dev Enh Index Eqs D EUR¬', logoURL: logo('logo-robeco.svg'), meta2: ISIN_EJEMPLO, rating: 3, price: '291,68', ...D22,
      breadcrumbs: [INVERTIR, { label: 'Fondos', href: '#' }, { label: 'Robeco Qi Global Dev Enh Index Eqs D EUR¬' }] }),
  },
  {
    id: 'plan', label: 'Plan de pensiones',
    producto: base({ productName: 'Plan De Pensiones Renta 4 Global Acciones', logoURL: logo('logo-r4-gestora.svg'), meta2: 'ES0123456789', rating: 3, price: '32,277985', ...D22, // ISIN (inventado)
      breadcrumbs: [INVERTIR, { label: 'Planes de pensiones', href: '#' }, { label: 'Plan De Pensiones Renta 4 Global Acciones' }] }),
  },
  {
    id: 'indice', label: 'Índice',
    producto: base({ productName: 'IBEX 35', logoURL: logo('flag-spain.svg'), price: '19.476,60', variation: -0.21, updated: '16:28:32', showActions: false, // el Figma del IBEX 35 no lleva acciones
      breadcrumbs: [INVERTIR, { label: 'Bolsas', href: '#' }, { label: 'Bolsa nacional', href: '#' }, { label: 'Índices', href: '#' }, { label: 'IBEX 35' }] }),
  },
  {
    id: 'cripto', label: 'Criptomoneda',
    producto: base({ productName: 'Bitcoin', logoURL: logo('crypto-btc.svg'), price: '74.956,20', variation: -2.85, updated: '14:45h',
      breadcrumbs: [INVERTIR, { label: 'Criptomonedas', href: '#' }, { label: 'Bitcoin' }] }),
  },
  {
    id: 'rf-letras', label: 'Renta fija · Letras del Tesoro',
    producto: base({ productName: 'LETRAS DEL TESORO DESC 09/10/2026', logoURL: logo('iso-letras-tesoro.svg'), currency: '%', price: '2,429', variation: 0.022, variationUnit: 'pbs', updated: '19:00h',
      breadcrumbs: [INVERTIR, { label: 'Renta fija', href: '#' }, { label: 'Letras del Tesoro', href: '#' }, { label: 'LETRAS DEL TESORO DESC 09/10/2026' }] }),
  },
  {
    id: 'rf-bono', label: 'Renta fija · Bonos del Estado',
    producto: base({ productName: 'OBL TESORO- 0,500 10/2031', logoURL: logo('flag-spain.svg'), currency: '%', price: '85,452', variation: 0.007, updated: '16:28:32',
      breadcrumbs: [INVERTIR, { label: 'Renta fija', href: '#' }, { label: 'Bonos del Estado', href: '#' }, { label: 'OBL TESORO- 0,500 10/2031' }] }),
  },
  {
    id: 'rf-privada', label: 'Renta fija · Deuda privada',
    producto: base({ productName: 'OS AUDASA- 3,500 05/2029', logoURL: logo('iso-san.svg'), price: '99,5512', variation: 0, updatedDate: '22 feb 2026',
      breadcrumbs: [INVERTIR, { label: 'Renta fija', href: '#' }, { label: 'Deuda privada', href: '#' }, { label: 'OS AUDASA- 3,500 05/2029' }] }),
  },
]

export const tipoPorId = (id) => TIPOS_PRODUCTO.find((t) => t.id === id)
