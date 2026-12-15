// DATOS DE EJEMPLO (prototipo) para el bloque «Tipo de producto» del panel Facilitador: la CABECERA (R4PageTitleProduct) de cada tipo de producto que aparece en el Figma "Proyectos - Fichas de Productos"
// (páginas «Acciones y sus Derivados (Desktop)» y «Resto de productos (Desktop)»). Los textos, precios, mercados y migas salen de esos frames; lo marcado con «(inventado)» no estaba en el diseño.
// Cambia la cabecera y, desde 2026-12-01, el Resumen y la caja de riesgo de cada tipo; el resto de la ficha (gráfico, productos relacionados…) sigue siendo el de la acción.
// `producto: null` = usa los datos de la propia pantalla (la acción IBERDROLA). El resto lleva el mismo menú de acciones secundarias (MENU). Los precios van como texto ya formateado porque cada tipo muestra los decimales que dice el Figma.
// Logos: componentes de Figma exportados a src/assets/logos con exportAsync (los de IBERDROLA, Bitcoin, la bandera de España y Audasa ya estaban; Amundi, Robeco, BME, Renta 4 Gestora y Letras del Tesoro se exportaron el 2026-11-29).
const logo = (f) => new URL('../assets/logos/' + f, import.meta.url).href

const MENU = [{ label: 'Comparar', icon: 'ic-balance-scale', showLink: false }, { label: 'Configurar tiempo real', icon: 'ic-clock', showLink: false }]
const T17 = { updated: '17:40h' }
const D22 = { updatedDate: '22 sep 2026' }
const INVERTIR = { label: 'Invertir', href: '#' }

// Filas del Resumen por tipo (Figma «Proyectos - Fichas de Productos», frames cl-ficha-*--dk de «Acciones y sus Derivados» y «Resto de productos», leídos el 2026-12-01). `resumen: undefined` = el de la acción;
// `null` = sin bloque Resumen. Lo marcado «(inferido)/(inventado)» no está en el diseño. `riesgo` = el nivel de la fila «Riesgo» (alimenta la caja de riesgo; sin él no se pinta).
// «MME» (Mercado de las 3 fichas de renta fija) y las fechas de vencimiento son literales del Figma (algunas parecen erratas: «MME», «09/19/2026»; el bono «10/2031» del nombre frente a «31/01/27»).
const INFO_RIESGO = { label: 'Más información sobre el riesgo' }
const info = (c) => ({ label: 'Más información sobre ' + c })
const base = (p) => ({ currency: 'EUR', secondaryActions: MENU, ...p })

export const TIPOS_PRODUCTO = [
  { id: 'accion', label: 'Acción', producto: null },
  {
    id: 'cfd', label: 'CFD',
    resumen: [{ concept: 'Tipo de producto', value: 'CFD' }, { concept: 'Subyacente', value: 'Iberdrola' }, { concept: 'Riesgo', value: '7/7', info: INFO_RIESGO }, { concept: 'Margen financiero (compra)', value: '6,35394444 %', info: info('Margen financiero (compra)') }, { concept: 'Margen financiero (venta)', value: '0,35394444 %', info: info('Margen financiero (venta)') }, { concept: 'Garantía CFD', value: '20 %', info: info('Garantía CFD') }, { concept: 'Mercado', value: 'BME' }],
    riesgo: { riskLevel: 7, maxRisk: 7 },
    producto: base({ productName: 'CFD IBERDROLA', logoURL: logo('iso-ibe.svg'), meta1: 'Garantía: 20%', market: { name: 'BME' }, price: '20,49', variation: 0.74, ...T17,
      breadcrumbs: [INVERTIR, { label: 'Derivados', href: '#' }, { label: 'CFDs', href: '#' }, { label: 'CFD IBERDROLA' }] }),
  },
  {
    id: 'futuro', label: 'Futuro',
    resumen: [{ concept: 'Tipo de producto', value: 'Futuro' }, { concept: 'Subyacente', value: 'Iberdrola' }, { concept: 'Riesgo', value: '7/7', info: INFO_RIESGO }, { concept: 'Mercado', value: 'MEFF' }, { concept: 'Fecha de vencimiento', value: '19/03/27' }, { concept: 'Tamaño del contrato', value: '100 acciones' }] /* vencimiento y tamaño: (inventados) a partir de «Mar 2027» de la cabecera; el Figma solo trae el futuro de oro (COMEX) */,
    riesgo: { riskLevel: 7, maxRisk: 7 },
    producto: base({ productName: 'Futuro IBERDROLA', logoURL: logo('iso-ibe.svg'), meta1: 'Entregas', meta2: 'Mar 2027', meta3: 'ES0000000001' /* ISIN (inventado) */, market: { name: 'MEFF' }, price: '20,79', variation: 0, ...T17,
      breadcrumbs: [INVERTIR, { label: 'Derivados', href: '#' }, { label: 'Futuros', href: '#' }, { label: 'Futuro IBERDROLA' }] }),
  },
  {
    id: 'opcion', label: 'Opción',
    resumen: [{ concept: 'Tipo de producto', value: 'Opción' }, { concept: 'Subyacente', value: 'Iberdrola' }, { concept: 'Mercado', value: 'MEFF' }, { concept: 'Fecha de vencimiento', value: 'Mar 2028' }] /* (inferido) sin Resumen en Figma: solo lo que dice la cabecera */,
    producto: base({ productName: 'Call IBERDROLA', logoURL: logo('iso-ibe.svg'), meta1: '21€', meta2: 'Mar 2028', market: { name: 'MEFF' }, price: '1,61', variation: 0, ...T17,
      breadcrumbs: [INVERTIR, { label: 'Derivados', href: '#' }, { label: 'Opciones', href: '#' }, { label: 'Call IBERDROLA' }] }),
  },
  {
    id: 'xrolling', label: 'xRolling',
    resumen: [{ concept: 'Tipo de producto', value: 'xRolling' }, { concept: 'Subyacente', value: 'USDJPY' }, { concept: 'Garantía', value: '8 %' }] /* (inferido) sin Resumen en Figma: solo lo que dice la cabecera */,
    producto: base({ productName: 'USDJPY', logoURL: logo('logo-xrolling-dollar.svg') /* currenciesLogos type=dollar (Figma Específicos 11177:445) */, meta1: 'Garantía: 8%', currency: 'USD', price: '158,31859', variation: 0, ...T17,
      breadcrumbs: [INVERTIR, { label: 'Derivados', href: '#' }, { label: 'xRolling', href: '#' }, { label: 'USDJPY' }] }),
  },
  {
    id: 'etf', label: 'ETF',
    resumen: [{ concept: 'Tipo de producto', value: 'ETF' }, { concept: 'Gestora', value: 'Amundi', link: { href: '#' } }, { concept: 'ISIN', value: 'LU1829218749' }, { concept: 'Ticker', value: 'COMO' }, { concept: 'Riesgo', value: '6/7', info: INFO_RIESGO }, { concept: 'Mercado', value: 'MILAN' }],
    riesgo: { riskLevel: 6, maxRisk: 7 },
    producto: base({ productName: 'Amundi Blmbrg Equal Weight Cmd Exagr Etf', logoURL: logo('logo-amundi.svg'), meta2: 'LU1829218749', market: { name: 'MILAN' }, price: '38,925', variation: 0.5, ...D22,
      breadcrumbs: [INVERTIR, { label: 'ETFs', href: '#' }, { label: 'Amundi Blmbrg Equal Weight Cmd Exagr Etf' }] }),
  },
  {
    id: 'fondo', label: 'Fondo',
    resumen: [{ concept: 'Tipo de producto', value: 'Fondo - Renta Variable' }, { concept: 'ISIN', value: 'LU1654173217' }, { concept: 'Gestora', value: 'Robeco', link: { href: '#' } }, { concept: 'Calificación Morningstar', rating: 4 }, { concept: 'Riesgo', value: '5/7', info: INFO_RIESGO }],
    riesgo: { riskLevel: 5, maxRisk: 7 },
    producto: base({ productName: 'Robeco Qi Global Dev Enh Index Eqs D EUR¬', logoURL: logo('logo-robeco.svg'), meta2: 'LU1654173217', rating: 4, price: '291,68', ...D22,
      breadcrumbs: [INVERTIR, { label: 'Fondos', href: '#' }, { label: 'Robeco Qi Global Dev Enh Index Eqs D EUR¬' }] }),
  },
  {
    id: 'plan', label: 'Plan de pensiones',
    resumen: [{ concept: 'Tipo de producto', value: 'Plan de pensiones' }, { concept: 'DGS', value: 'N1654', info: info('DGS') }, { concept: 'Calificación Morningstar', rating: 4 }, { concept: 'Riesgo', value: '4/7', info: INFO_RIESGO }],
    riesgo: { riskLevel: 4, maxRisk: 7 },
    producto: base({ productName: 'Plan De Pensiones Renta 4 Global Acciones', logoURL: logo('logo-r4-gestora.svg'), meta2: 'ES0123456789', rating: 3, price: '32,277985', ...D22, // ISIN (inventado)
      breadcrumbs: [INVERTIR, { label: 'Planes de pensiones', href: '#' }, { label: 'Plan De Pensiones Renta 4 Global Acciones' }] }),
  },
  {
    id: 'indice', label: 'Índice',
    resumen: null /* el Figma del IBEX 35 no lleva «Resumen» */,
    producto: base({ productName: 'IBEX 35', logoURL: logo('flag-spain.svg'), price: '19.476,60', variation: -0.21, updated: '16:28:32', showActions: false, // el Figma del IBEX 35 no lleva acciones
      breadcrumbs: [INVERTIR, { label: 'Bolsas', href: '#' }, { label: 'Bolsa nacional', href: '#' }, { label: 'Índices', href: '#' }, { label: 'IBEX 35' }] }),
  },
  {
    id: 'cripto', label: 'Criptomoneda',
    resumen: null /* el Figma de Bitcoin no lleva «Resumen» (sí «Datos de la sesión» y «Rentabilidades») */,
    producto: base({ productName: 'Bitcoin', logoURL: logo('crypto-btc.svg'), price: '74.956,20', variation: -2.85, updated: '14:45h',
      breadcrumbs: [INVERTIR, { label: 'Criptomonedas', href: '#' }, { label: 'Bitcoin' }] }),
  },
  {
    id: 'rf-letras', label: 'Renta fija · Letras del Tesoro',
    resumen: [{ concept: 'Tipo de producto', value: 'Letra del Tesoro' }, { concept: 'ISIN', value: 'ES0L02610092' }, { concept: 'Ticker', value: 'T1T21951' }, { concept: 'TIR', value: '2,429 %' }, { concept: 'Fecha de vencimiento', value: '09/10/26' }, { concept: 'Cupón', value: '0' }, { concept: 'Mercado', value: 'MME' }],
    producto: base({ productName: 'LETRAS DEL TESORO DESC 09/10/2026', logoURL: logo('iso-letras-tesoro.svg'), meta2: 'ES0L02610092', currency: '%', price: '2,429', variation: 0.022, variationUnit: 'pbs', updated: '19:00h',
      breadcrumbs: [INVERTIR, { label: 'Renta fija', href: '#' }, { label: 'Letras del Tesoro', href: '#' }, { label: 'LETRAS DEL TESORO DESC 09/10/2026' }] }),
  },
  {
    id: 'rf-bono', label: 'Renta fija · Bonos del Estado',
    resumen: [{ concept: 'Tipo de producto', value: 'Obligaciones del Estado' }, { concept: 'ISIN', value: 'ES0000012I32' }, { concept: 'Ticker', value: 'T3T14676' }, { concept: 'TIR', value: '3,66 %', info: info('TIR') }, { concept: 'Fecha de vencimiento', value: '31/01/27' }, { concept: 'Cupón', value: '0,50%' }, { concept: 'Mercado', value: 'MME' }],
    producto: base({ productName: 'OBL TESORO- 0,500 10/2031', logoURL: logo('flag-spain.svg'), meta2: 'ES0000012I32', currency: '%', price: '85,452', variation: 0.007, updated: '16:28:32',
      breadcrumbs: [INVERTIR, { label: 'Renta fija', href: '#' }, { label: 'Bonos del Estado', href: '#' }, { label: 'OBL TESORO- 0,500 10/2031' }] }),
  },
  {
    id: 'rf-privada', label: 'Renta fija · Deuda privada',
    resumen: [{ concept: 'Tipo de producto', value: 'Deuda privada' }, { concept: 'ISIN', value: 'ES0211839263' }, { concept: 'Ticker', value: 'A3T15906' }, { concept: 'TIR', value: '3,6589 %', info: info('TIR') }, { concept: 'Fecha de vencimiento', value: '16/05/29' }, { concept: 'Cupón', value: '3,50%' }, { concept: 'Mercado', value: 'MME' }],
    producto: base({ productName: 'OS AUDASA- 3,500 05/2029', logoURL: logo('iso-san.svg'), meta2: 'ES0211839263', price: '99,5512', variation: 0, updatedDate: '22 feb 2026',
      breadcrumbs: [INVERTIR, { label: 'Renta fija', href: '#' }, { label: 'Deuda privada', href: '#' }, { label: 'OS AUDASA- 3,500 05/2029' }] }),
  },
]

export const tipoPorId = (id) => TIPOS_PRODUCTO.find((t) => t.id === id)
