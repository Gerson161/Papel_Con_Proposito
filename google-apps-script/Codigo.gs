// ============================================================================
// MOTOR DE BASE DE DATOS, API REST VERCEL Y CONSOLA ADMIN - PAPEL CON PROPÓSITO
// UNIVERSIDAD CONTINENTAL CUSCO · GRUPO C505 · VERSIÓN FINAL PRODUCCIÓN
// ============================================================================

var DEFAULT_CATALOG_SEED = [
  [
    'prod_kuskalla',
    'Libreta Artesanal "Kuskalla" A5',
    '100 hojas recuperadas · Guardas con semilla de Muña',
    'Libretas & Estudio',
    9.0,
    900,
    '12L de agua',
    'Muña Andina',
    28,
    'Más Vendido',
    '#10b981',
    '/images/products/libreta-kuskalla.jpg',
    'Libreta de tapa dura prensada artesanalmente con papel residual de la Universidad Continental Cusco, costura expuesta de hilo orgánico y separador plantable.',
    JSON.stringify([
      'Formato A5 (14.8 × 21 cm)',
      '100 hojas 100% recuperadas',
      'Costura expuesta artesanal',
      'Incluye separador germinable'
    ]),
    'Sí'
  ],
  [
    'prod_portalapices',
    'Portalápices Artesanal de Supraciclaje',
    'Estructura rígida de rollos prensados y etiqueta plantable',
    'Organización',
    5.0,
    500,
    '8L de agua',
    'Manzanilla del Valle',
    19,
    'Diseño 01',
    '#f59e0b',
    '/images/products/portalapices-cilindrico.png',
    'Organizador de escritorio de alta resistencia elaborado mediante técnica de enrollado y prensado ecológico con acabado natural y etiqueta germinable.',
    JSON.stringify([
      'Tubos prensados de alta rigidez',
      'Acabado ecológico multicolor',
      'Base estable antideslizante',
      'Etiqueta kraft con semillas'
    ]),
    'Sí'
  ],
  [
    'prod_portalapices_2',
    'Portalápices Artesanal Eco-Cusco (Diseño Hexagonal)',
    'Estructura modular de cartón recuperado y acabado rústico',
    'Organización',
    6.0,
    600,
    '8.5L de agua',
    'Manzanilla y Muña',
    15,
    'Diseño 02',
    '#14b8a6',
    '/images/products/portalapices-hexagonal.jpg',
    'Segundo diseño artesanal elaborado con tubos en espiral y láminas de papel residual del campus UC Cusco. Firme, estético y 100% biodegradable.',
    JSON.stringify([
      'Diseño en espiral supraciclada',
      'Cuerda de yute natural',
      'Etiqueta plantable artesanal',
      'Hecho a mano en Cusco'
    ]),
    'Sí'
  ],
  [
    'prod_florece',
    'Pack "Papel que Florece" (15 unid.)',
    'Tarjetas y separadores 100% germinables con semillas vivas',
    'Papel que Florece',
    7.0,
    700,
    '15L de agua',
    'Muña, Manzanilla y Huacatay',
    34,
    'Innovación Estrella',
    '#84cc16',
    '/images/products/papel-que-florece.jpg',
    'Papel biodegradable texturizado con semillas nativas del Cusco. Escribe tus notas o dedicatorias y, al terminar de usarlo, siémbralo en tierra para que nazca una planta.',
    JSON.stringify([
      'Pack de 15 láminas germinables',
      'Semillas vivas certificadas',
      'Germinación en 5 a 10 días',
      'Libre de tintas tóxicas'
    ]),
    'Sí'
  ],
  [
    'prod_agenda',
    'Agenda "Continental Circular 2026"',
    'Planificador por ciclos con 4 separadores plantables',
    'Libretas & Estudio',
    15.0,
    1500,
    '24L de agua',
    'Mix Aromático Andino',
    16,
    'Edición UC Cusco',
    '#06b6d4',
    '/images/products/agenda-circular.jpg',
    'Diseñada para organizar tus semanas de evaluaciones parciales y finales. Incluye control de hábitos ecológicos, 4 separadores germinables y código QR de trazabilidad.',
    JSON.stringify([
      'Planificador académico 2026',
      '4 separadores con semillas',
      'Tapa prensada verde bosque',
      'QR de impacto ambiental'
    ]),
    'Sí'
  ],
  [
    'prod_block',
    'Block de Apuntes Rápidos Eco-UC',
    '80 hojas seleccionadas y recuperadas con cubierta kraft',
    'Libretas & Estudio',
    6.0,
    600,
    '9L de agua',
    'Huacatay Cusqueño',
    42,
    'Precio Estudiantil',
    '#22c55e',
    '/images/products/block-apuntes.jpg',
    'Ideal para cálculos, laboratorios y bocetos diarios. Aprovecha de forma limpia y estética la fibra recuperada dentro del campus.',
    JSON.stringify([
      '80 hojas de 1 cara recuperada',
      'Cubierta kraft prensada',
      'Encolado superior limpio',
      'Formato práctico de mochila'
    ]),
    'Sí'
  ],
  [
    'prod_kit_eventos',
    'Kit Certificados & Credenciales Plantables',
    'Pack de 10 credenciales para congresos y charlas UC',
    'Papel que Florece',
    12.0,
    1200,
    '20L de agua',
    'Manzanilla y Muña',
    22,
    'Eventos Académicos',
    '#10b981',
    '/images/products/kit-certificados.jpg',
    'Para clubes estudiantiles y facultades que desean entregar un recuerdo vivo a sus ponentes e invitados que germina en maceta tras el evento.',
    JSON.stringify([
      'Pack de 10 unidades A5/credencial',
      'Cordón biodegradable de yute',
      'Personalizable para eventos UC',
      '100% compostable y germinable'
    ]),
    'Sí'
  ]
];

var DEFAULT_STATIONS_CONFIG = [
  {
    id: 'est_biblio',
    code: 'ECO-01',
    name: 'Eco-Estación 01 · Biblioteca Central',
    shortName: 'Biblioteca Central',
    location: 'Primer Piso · Junto al ingreso de salas de lectura',
    status: 'Activo · Capacidad al 45%',
    capacityPercent: 45,
    schedule: 'Lun a Sáb · 7:00 a.m. - 9:00 p.m.',
    type: 'Estudiantes & General',
    bonus: '+10% trazabilidad rápida en horas libres'
  },
  {
    id: 'est_ing',
    code: 'ECO-02',
    name: 'Eco-Estación 02 · Pabellón de Ingeniería',
    shortName: 'Pabellón Ingeniería',
    location: 'Pasillo Principal · Salida de Laboratorios de Cómputo',
    status: 'Activo · Capacidad al 62%',
    capacityPercent: 62,
    schedule: 'Lun a Sáb · 7:00 a.m. - 10:00 p.m.',
    type: 'Estudiantes & Prácticas',
    bonus: 'Recepción rápida con escaneo QR directo'
  },
  {
    id: 'est_copiado',
    code: 'ECO-03',
    name: 'Eco-Estación 03 · Centro de Fotocopiadoras',
    shortName: 'Fotocopiadoras',
    location: 'Zona de Impresiones y Servicios Académicos',
    status: 'Activo · Capacidad al 30%',
    capacityPercent: 30,
    schedule: 'Lun a Vie · 8:00 a.m. - 8:00 p.m.',
    type: 'Hojas con 1 cara útil y descartes',
    bonus: 'Separación asistida para reutilización inmediata'
  },
  {
    id: 'est_docente',
    code: 'ECO-04',
    name: 'Eco-Estación 04 · Área Académica & Aulas',
    shortName: 'Área Académica',
    location: 'Pasaje Peatonal Central de Docencia (Buzón Seguro)',
    status: 'Blindaje Activo · Acopio Continuo',
    capacityPercent: 38,
    schedule: 'Lun a Sáb · 7:00 a.m. - 8:00 p.m.',
    type: 'Exclusivo Evaluaciones & Documentos',
    bonus: 'Opción de trituración confidencial certificada'
  }
];

// ----------------------------------------------------------------------------
// MENÚ NATIVO EN GOOGLE SHEETS
// ----------------------------------------------------------------------------

function onOpen() {
  try {
    SpreadsheetApp.getUi()
      .createMenu('🌿 Papel con Propósito')
      .addItem('🔧 Actualizar estructura v2 (sin borrar datos)', 'menuActualizarEstructuraV2')
      .addSeparator()
      .addItem('🪙 Sumar / Ajustar Eco-Puntos a usuario', 'menuSumarPuntos')
      .addItem('✅ Validar Ticket QR de entrega', 'menuValidarTicket')
      .addItem('📦 Cambiar estado de Pedido', 'menuActualizarPedido')
      .addToUi();
  } catch (e) {
    // Contexto sin UI
  }
}

function menuActualizarEstructuraV2() {
  inicializarBaseDeDatos();
  SpreadsheetApp.getUi().alert(
    'Estructura actualizada',
    'Todas las pestañas (Usuarios, Historial_Entregas, Pedidos_Canjes, Catalogo_Productos y Configuracion_Web) están sincronizadas para la versión final.',
    SpreadsheetApp.getUi().ButtonSet.OK
  );
}

function menuSumarPuntos() {
  var ui = SpreadsheetApp.getUi();
  var respEmail = ui.prompt(
    'Sumar o ajustar Eco-Puntos',
    'Ingresa el correo del usuario (@continental.edu.pe o @gmail.com):',
    ui.ButtonSet.OK_CANCEL
  );
  if (respEmail.getSelectedButton() !== ui.Button.OK) return;
  var correo = String(respEmail.getResponseText() || '').trim().toLowerCase();
  if (!correo) return;

  var respPts = ui.prompt(
    'Cantidad de Eco-Puntos',
    'Ingresa los puntos a sumar (ej. 100) o restar (ej. -50) para ' + correo + ':',
    ui.ButtonSet.OK_CANCEL
  );
  if (respPts.getSelectedButton() !== ui.Button.OK) return;
  var res = sumarPuntosUsuarioInterno(correo, Number(respPts.getResponseText()));
  ui.alert(res.ok ? 'Saldo actualizado' : 'Error', res.ok ? res.mensaje : res.error, ui.ButtonSet.OK);
}

function menuValidarTicket() {
  var ui = SpreadsheetApp.getUi();
  var respTicket = ui.prompt(
    'Validar entrega de papel en recepción',
    'Ingresa el ID de Ticket (TICKET-...) o Código QR (UC-...):',
    ui.ButtonSet.OK_CANCEL
  );
  if (respTicket.getSelectedButton() !== ui.Button.OK) return;
  var ticketId = String(respTicket.getResponseText() || '').trim();
  if (!ticketId) return;

  var respKilos = ui.prompt(
    'Peso real en balanza (opcional)',
    'Si pesaste un monto distinto en kg (ej. 1.5), escríbelo. Déjalo vacío para usar el estimado:',
    ui.ButtonSet.OK_CANCEL
  );
  if (respKilos.getSelectedButton() !== ui.Button.OK) return;
  var rawKg = String(respKilos.getResponseText() || '').trim();
  var res = validarEntregaRecepcion(ticketId, rawKg ? Number(rawKg) : undefined);
  ui.alert(res.ok ? 'Entrega validada' : 'Error', res.ok ? res.mensaje : res.error, ui.ButtonSet.OK);
}

function menuActualizarPedido() {
  var ui = SpreadsheetApp.getUi();
  var respPedido = ui.prompt(
    'Actualizar estado de pedido',
    'Ingresa el ID del pedido (ej. PED-12345):',
    ui.ButtonSet.OK_CANCEL
  );
  if (respPedido.getSelectedButton() !== ui.Button.OK) return;
  var idPedido = String(respPedido.getResponseText() || '').trim();
  if (!idPedido) return;

  var respEstado = ui.prompt(
    'Nuevo estado para ' + idPedido,
    'Opciones: Pendiente de Despacho · En preparación · Listo para recojo en Campus · En camino · Entregado · Cancelado',
    ui.ButtonSet.OK_CANCEL
  );
  if (respEstado.getSelectedButton() !== ui.Button.OK) return;
  var res = actualizarEstadoPedidoInterno(idPedido, String(respEstado.getResponseText() || '').trim());
  ui.alert(res.ok ? 'Pedido actualizado' : 'Error', res.ok ? res.mensaje : res.error, ui.ButtonSet.OK);
}

// ----------------------------------------------------------------------------
// INICIALIZACIÓN Y MIGRACIÓN AUTOMÁTICA V1 -> V2 (NO BORRA DATOS EXISTENTES)
// ----------------------------------------------------------------------------

function asegurarEsquemaV2(ss) {
  // 1. Usuarios
  var shUsuarios = ss.getSheetByName('Usuarios');
  if (!shUsuarios) {
    shUsuarios = ss.insertSheet('Usuarios');
    shUsuarios.appendRow([
      'Correo', 'PIN', 'Nombre', 'Rol', 'EcoPuntos',
      'Kilos_Reciclados', 'Agua_Ahorrada_L', 'Facultad', 'Fecha_Registro'
    ]);
    shUsuarios.appendRow([
      'gcurasi@continental.edu.pe', '1234', 'Gerson Curasi', 'Admin',
      870, 13.5, 162, 'Equipo Fundador C505', new Date()
    ]);
  } else {
    if (shUsuarios.getLastColumn() < 8) shUsuarios.getRange(1, 8).setValue('Facultad');
    if (shUsuarios.getLastColumn() < 9) shUsuarios.getRange(1, 9).setValue('Fecha_Registro');
  }

  // 2. Historial_Entregas
  var shEntregas = ss.getSheetByName('Historial_Entregas');
  if (!shEntregas) {
    shEntregas = ss.insertSheet('Historial_Entregas');
    shEntregas.appendRow([
      'ID_Entrega', 'Fecha', 'Correo', 'Nombre', 'Punto_Acopio',
      'Hojas', 'Kilos', 'Puntos_Ganados', 'Confidencial', 'Estado', 'Codigo_Validacion'
    ]);
  }

  // 3. Pedidos_Canjes
  var shPedidos = ss.getSheetByName('Pedidos_Canjes');
  if (!shPedidos) {
    shPedidos = ss.insertSheet('Pedidos_Canjes');
    shPedidos.appendRow([
      'ID_Pedido', 'Fecha', 'Correo', 'Nombre', 'Productos',
      'Puntos_Usados', 'Monto_Soles', 'Metodo_Pago', 'Metodo_Entrega',
      'Direccion_Envio', 'Estado', 'Detalle_JSON'
    ]);
  } else if (shPedidos.getLastColumn() < 12) {
    shPedidos.getRange(1, 12).setValue('Detalle_JSON');
  }

  // 4. Catalogo_Productos (nuevo v2: sincroniza productos y stock en vivo con Vercel)
  var shCatalogo = ss.getSheetByName('Catalogo_Productos');
  if (!shCatalogo) {
    shCatalogo = ss.insertSheet('Catalogo_Productos');
    shCatalogo.appendRow([
      'ID', 'Nombre', 'Subtitulo', 'Categoria', 'Precio_Soles',
      'Puntos_Canje', 'Agua_Ahorrada', 'Semilla', 'Stock', 'Badge',
      'Accent_Color', 'Imagen_URL', 'Descripcion', 'Specs_JSON', 'Activo'
    ]);
    for (var p = 0; p < DEFAULT_CATALOG_SEED.length; p++) {
      shCatalogo.appendRow(DEFAULT_CATALOG_SEED[p]);
    }
  }

  // 5. Configuracion_Web (nuevo v2: textos del hero, envío, yape, eco-estaciones)
  var shConfig = ss.getSheetByName('Configuracion_Web');
  if (!shConfig) {
    shConfig = ss.insertSheet('Configuracion_Web');
    shConfig.appendRow(['Clave', 'Valor', 'Descripcion']);
    shConfig.appendRow(['hero_kicker', 'UC Cusco · Economía Circular · Studio C505', 'Etiqueta superior del Hero en la página principal']);
    shConfig.appendRow(['hero_announcement', '', 'Banner opcional de campaña o anuncio en la página principal']);
    shConfig.appendRow(['shipping_cost_soles', '1.5', 'Costo de envío a domicilio en Soles (entre S/ 1.00 y S/ 2.00)']);
    shConfig.appendRow(['yape_number', '984 505 202', 'Número de Yape / Plin mostrado en Confirmación de Pago']);
    shConfig.appendRow(['paper_recycled_kg', '', 'Cantidad manual de papel reciclado en kg (vacío = suma automática)']);
    shConfig.appendRow(['whatsapp_phone', '51972213867', 'Número de WhatsApp del vendedor con código de país']);
    shConfig.appendRow(['social_tiktok', 'https://www.tiktok.com/@papelconproposito.uc', 'Enlace oficial a TikTok']);
    shConfig.appendRow(['social_instagram', 'https://www.instagram.com/papelconproposito.uc/', 'Enlace oficial a Instagram']);
    shConfig.appendRow(['social_facebook', 'https://www.facebook.com/papelconproposito.uc', 'Enlace oficial a Facebook']);
    shConfig.appendRow(['vercel_url', 'https://papel-con-proposito.vercel.app', 'URL pública de la web principal en Vercel']);
    shConfig.appendRow(['campus_stations_json', JSON.stringify(DEFAULT_STATIONS_CONFIG), 'Estado y porcentaje de llenado de las 4 Eco-Estaciones']);
  }

  return {
    shUsuarios: shUsuarios,
    shEntregas: shEntregas,
    shPedidos: shPedidos,
    shCatalogo: shCatalogo,
    shConfig: shConfig
  };
}

function inicializarBaseDeDatos() {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  asegurarEsquemaV2(ss);
}

// ----------------------------------------------------------------------------
// UTILIDADES DE PARSEO Y FORMATO
// ----------------------------------------------------------------------------

function parseBooleanParam(val) {
  if (val === true || val === 1) return true;
  if (val === false || val === 0 || val === null || val === undefined) return false;
  var s = String(val).trim().toLowerCase();
  return s === 'true' || s === '1' || s === 'sí' || s === 'si' || s === 'yes';
}

function formatFechaLegible(val) {
  if (!val) return '';
  if (Object.prototype.toString.call(val) === '[object Date]' && !isNaN(val.getTime())) {
    return Utilities.formatDate(val, 'America/Lima', 'dd/MM/yyyy HH:mm');
  }
  return String(val);
}

function esCorreoPermitido(correo) {
  var clean = String(correo || '').trim().toLowerCase();
  return /^[^\s@]+@(continental\.edu\.pe|gmail\.com)$/.test(clean);
}

function construirUsuarioDesdeFila(row) {
  var puntos = Number(row[4]) || 0;
  return {
    correo: String(row[0] || '').trim().toLowerCase(),
    nombre: String(row[2] || '').trim(),
    rol: String(row[3] || 'Usuario').trim(),
    ecoPuntos: puntos,
    ecoPoints: puntos,
    kilos: +(Number(row[5]) || 0).toFixed(2),
    agua: +(Number(row[6]) || 0).toFixed(1),
    facultad: row[7] ? String(row[7]).trim() : '',
    fechaRegistro: formatFechaLegible(row[8])
  };
}

function mapearCatalogo(shCatalogo, incluirInactivos) {
  var data = shCatalogo.getDataRange().getValues();
  var productos = [];
  for (var i = 1; i < data.length; i++) {
    var row = data[i];
    var id = String(row[0] || '').trim();
    var nombre = String(row[1] || '').trim();
    if (!id || !nombre) continue;

    var activoVal = row[14] !== undefined && row[14] !== '' ? parseBooleanParam(row[14]) : true;
    if (!incluirInactivos && !activoVal) continue;

    var specs = [];
    if (row[13]) {
      try {
        var parsedSpecs = JSON.parse(String(row[13]));
        if (Array.isArray(parsedSpecs)) {
          for (var s = 0; s < parsedSpecs.length; s++) {
            if (String(parsedSpecs[s] || '').trim()) specs.push(String(parsedSpecs[s]).trim());
          }
        }
      } catch (e) {
        specs = String(row[13]).split(/\r?\n|\|/).map(function (t) { return t.trim(); }).filter(Boolean);
      }
    }

    var price = Math.max(0.5, Number(row[4]) || 0);
    var ptsCost = Number(row[5]) || Math.round(price * 100);
    var stock = Math.max(0, Math.round(Number(row[8]) || 0));

    productos.push({
      rowIndex: i + 1,
      id: id,
      name: nombre,
      subtitle: String(row[2] || '').trim(),
      category: String(row[3] || 'Libretas & Estudio').trim(),
      priceSoles: +price.toFixed(2),
      pointsCost: Math.round(ptsCost),
      waterSaved: String(row[6] || '10L de agua').trim(),
      seedType: String(row[7] || 'Semillas nativas').trim(),
      stock: stock,
      badge: String(row[9] || 'Eco-UC').trim(),
      accentColor: String(row[10] || '#10b981').trim(),
      imageUrl: String(row[11] || '/images/products/libreta-kuskalla.jpg').trim(),
      description: String(row[12] || '').trim(),
      specs: specs.length > 0 ? specs : ['Elaborado artesanalmente en UC Cusco'],
      active: activoVal
    });
  }
  return productos;
}

function leerConfiguracionWeb(shConfig) {
  var data = shConfig.getDataRange().getValues();
  var map = {};
  for (var i = 1; i < data.length; i++) {
    var k = String(data[i][0] || '').trim();
    if (k) map[k] = data[i][1];
  }

  var stations = DEFAULT_STATIONS_CONFIG;
  if (map.campus_stations_json) {
    try {
      var parsedSt = JSON.parse(String(map.campus_stations_json));
      if (Array.isArray(parsedSt) && parsedSt.length > 0) stations = parsedSt;
    } catch (e) {
      stations = DEFAULT_STATIONS_CONFIG;
    }
  }

  var shipNum = Number(map.shipping_cost_soles);
  var shippingCostSoles = (isFinite(shipNum) && shipNum >= 0 && shipNum <= 50) ? +shipNum.toFixed(2) : 1.5;

  var rawKg = map.paper_recycled_kg;
  var kgNum = (rawKg !== undefined && rawKg !== null && String(rawKg).trim() !== '') ? Number(rawKg) : NaN;
  var paperRecycledKg = (isFinite(kgNum) && kgNum >= 0) ? +kgNum.toFixed(1) : null;

  return {
    heroKicker: String(map.hero_kicker || 'UC Cusco · Economía Circular · Studio C505').trim(),
    heroAnnouncement: String(map.hero_announcement || '').trim(),
    shippingCostSoles: shippingCostSoles,
    yapeNumber: String(map.yape_number || '984 505 202').trim(),
    paperRecycledKg: paperRecycledKg,
    whatsappPhone: String(map.whatsapp_phone || '51972213867').trim(),
    socialTikTok: String(map.social_tiktok || 'https://www.tiktok.com/@papelconproposito.uc').trim(),
    socialInstagram: String(map.social_instagram || 'https://www.instagram.com/papelconproposito.uc/').trim(),
    socialFacebook: String(map.social_facebook || 'https://www.facebook.com/papelconproposito.uc').trim(),
    vercelUrl: String(map.vercel_url || 'https://papel-con-proposito.vercel.app').trim(),
    stations: stations
  };
}

// ----------------------------------------------------------------------------
// PUNTOS DE ENTRADA WEB: CONSOLA ADMIN (Index.html) Y API REST VERCEL
// ----------------------------------------------------------------------------

function doGet(e) {
  if (e && e.parameter && e.parameter.action) {
    return procesarPeticionAPI(e.parameter);
  }
  return HtmlService.createHtmlOutputFromFile('Index')
    .setTitle('Panel Administrador · Papel con Propósito UC Cusco')
    .setXFrameOptionsMode(HtmlService.XFrameOptionsMode.ALLOWALL)
    .addMetaTag('viewport', 'width=device-width, initial-scale=1, maximum-scale=1');
}

function doPost(e) {
  try {
    var params = {};
    if (e && e.postData && e.postData.contents) {
      params = JSON.parse(e.postData.contents);
    } else if (e && e.parameter) {
      params = e.parameter;
    }
    return procesarPeticionAPI(params);
  } catch (err) {
    return ContentService.createTextOutput(JSON.stringify({ ok: false, error: err.toString() }))
      .setMimeType(ContentService.MimeType.JSON);
  }
}

function validarAdminSecret(params) {
  var configured = PropertiesService.getScriptProperties().getProperty('ADMIN_SECRET');
  if (!configured || !String(configured).trim()) return false;
  return String((params && params.adminSecret) || '').trim() === String(configured).trim();
}

function procesarPeticionAPI(params) {
  var resultado = { ok: false, error: 'Acción no válida' };
  try {
    var action = String((params && params.action) || '').trim();
    if (action === 'login') {
      resultado = iniciarSesion(params.correo, params.pin || params.password);
    } else if (action === 'registro') {
      resultado = registrarUsuario(params);
    } else if (action === 'obtenerUsuario') {
      resultado = obtenerUsuarioActual(params.correo);
    } else if (action === 'registrarPaseEntrega' || action === 'registrarEntrega') {
      resultado = registrarPaseEntrega(params);
    } else if (action === 'validarEntregaRecepcion') {
      resultado = validarEntregaRecepcion(params.idTicket, params.kilosReales);
    } else if (action === 'crearPedido') {
      resultado = registrarCanjePedido(params);
    } else if (action === 'obtenerDatos' || action === 'obtenerEstadoGlobal') {
      resultado = obtenerEstadoGlobal(params.correo);
    } else if (action === 'obtenerEntregas' || action === 'misEntregas') {
      resultado = obtenerEntregas(params.correo);
    } else if (action === 'obtenerPedidos' || action === 'misPedidos') {
      resultado = obtenerPedidos(params.correo);
    } else if (action === 'sumarPuntosUsuario') {
      if (!validarAdminSecret(params)) {
        resultado = { ok: false, error: 'No autorizado.' };
      } else {
        resultado = sumarPuntosUsuarioInterno(params.correo, Number(params.deltaPuntos || params.puntos || 0));
      }
    } else if (action === 'actualizarEstadoPedido') {
      if (!validarAdminSecret(params)) {
        resultado = { ok: false, error: 'No autorizado.' };
      } else {
        resultado = actualizarEstadoPedidoInterno(params.idPedido, params.estado);
      }
    }
  } catch (err) {
    resultado = { ok: false, error: err.toString() };
  }
  return ContentService.createTextOutput(JSON.stringify(resultado))
    .setMimeType(ContentService.MimeType.JSON);
}

// ----------------------------------------------------------------------------
// GESTIÓN DE SESIÓN Y USUARIOS PÚBLICOS
// ----------------------------------------------------------------------------

function iniciarSesion(correo, pin) {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var sheets = asegurarEsquemaV2(ss);
  var sh = sheets.shUsuarios;

  var data = sh.getDataRange().getValues();
  correo = String(correo || '').trim().toLowerCase();
  pin = String(pin || '').trim();

  if (!pin) {
    return { ok: false, error: 'Ingresa tu contraseña o PIN.' };
  }

  for (var i = 1; i < data.length; i++) {
    var emailFila = String(data[i][0]).trim().toLowerCase();
    if (emailFila === correo) {
      var pinGuardado = String(data[i][1] !== undefined && data[i][1] !== null ? data[i][1] : '').trim();
      if (!pinGuardado || pinGuardado === pin) {
        return { ok: true, usuario: construirUsuarioDesdeFila(data[i]) };
      } else {
        return { ok: false, error: 'La contraseña o PIN ingresado es incorrecto.' };
      }
    }
  }

  return { ok: false, error: 'No se encontró ninguna cuenta con este correo. Por favor regístrate.' };
}

function registrarUsuario(datos) {
  var lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    var ss = SpreadsheetApp.getActiveSpreadsheet();
    var sheets = asegurarEsquemaV2(ss);
    var sh = sheets.shUsuarios;

    var correo = String(datos.correo || '').trim().toLowerCase();
    if (!correo) return { ok: false, error: 'El correo electrónico es obligatorio.' };
    if (!esCorreoPermitido(correo)) {
      return { ok: false, error: 'El correo debe terminar en @continental.edu.pe o @gmail.com' };
    }

    var nombre = String(datos.nombre || '').trim();
    if (!nombre) return { ok: false, error: 'Por favor ingresa tu nombre y apellidos.' };
    if (!/^[a-zA-ZáéíóúÁÉÍÓÚñÑüÜ\s]{2,60}$/.test(nombre)) {
      return { ok: false, error: 'El nombre solo debe contener letras y espacios.' };
    }

    var pin = String(datos.pin || datos.password || '').trim();
    if (!pin || pin.length < 4) {
      return { ok: false, error: 'La contraseña debe tener al menos 4 caracteres.' };
    }

    var data = sh.getDataRange().getValues();
    for (var i = 1; i < data.length; i++) {
      if (String(data[i][0]).trim().toLowerCase() === correo) {
        return { ok: false, error: 'Ya existe una cuenta registrada con este correo. Por favor inicia sesión.' };
      }
    }

    var rol = 'Usuario';
    var puntosBienvenida = 50;
    sh.appendRow([
      correo, pin, nombre, rol, puntosBienvenida, 0, 0,
      String(datos.facultad || '').trim(), new Date()
    ]);

    return {
      ok: true,
      mensaje: '¡Cuenta creada con éxito! Se añadieron +50 Eco-Puntos de bienvenida.',
      usuario: {
        correo: correo,
        nombre: nombre,
        rol: rol,
        ecoPuntos: puntosBienvenida,
        ecoPoints: puntosBienvenida,
        kilos: 0,
        agua: 0,
        facultad: String(datos.facultad || '').trim()
      }
    };
  } finally {
    lock.releaseLock();
  }
}

function obtenerUsuarioActual(correo) {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var sheets = asegurarEsquemaV2(ss);
  var data = sheets.shUsuarios.getDataRange().getValues();
  correo = String(correo || '').trim().toLowerCase();

  for (var i = 1; i < data.length; i++) {
    if (String(data[i][0]).trim().toLowerCase() === correo) {
      return { ok: true, usuario: construirUsuarioDesdeFila(data[i]) };
    }
  }
  return { ok: false, error: 'Usuario no encontrado' };
}

function sumarPuntosUsuarioInterno(correo, deltaPuntos) {
  var lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    var cleanCorreo = String(correo || '').trim().toLowerCase();
    var delta = Math.round(Number(deltaPuntos));
    if (!cleanCorreo || !esCorreoPermitido(cleanCorreo)) {
      return { ok: false, error: 'Correo inválido.' };
    }
    if (!isFinite(delta) || delta === 0) {
      return { ok: false, error: 'Ingresa un número de puntos distinto de 0.' };
    }

    var ss = SpreadsheetApp.getActiveSpreadsheet();
    var sheets = asegurarEsquemaV2(ss);
    var shU = sheets.shUsuarios;
    var uData = shU.getDataRange().getValues();

    for (var i = 1; i < uData.length; i++) {
      if (String(uData[i][0]).trim().toLowerCase() === cleanCorreo) {
        var saldoActual = Number(uData[i][4]) || 0;
        var nuevoSaldo = Math.max(0, saldoActual + delta);
        shU.getRange(i + 1, 5).setValue(nuevoSaldo);
        var updatedRow = uData[i].slice();
        updatedRow[4] = nuevoSaldo;
        return {
          ok: true,
          nuevoSaldo: nuevoSaldo,
          usuario: construirUsuarioDesdeFila(updatedRow),
          mensaje: 'Saldo de ' + cleanCorreo + ' actualizado: ' + saldoActual + ' → ' + nuevoSaldo + ' Eco-Puntos.'
        };
      }
    }
    return { ok: false, error: 'Usuario no encontrado en la pestaña Usuarios.' };
  } finally {
    lock.releaseLock();
  }
}

// ----------------------------------------------------------------------------
// PASES DE ENTREGA DE PAPEL Y VALIDACIÓN FÍSICA
// ----------------------------------------------------------------------------

function registrarPaseEntrega(datos) {
  var lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    var ss = SpreadsheetApp.getActiveSpreadsheet();
    var sheets = asegurarEsquemaV2(ss);
    var shE = sheets.shEntregas;

    var correo = String(datos.correo || '').trim().toLowerCase();
    if (!esCorreoPermitido(correo)) {
      return { ok: false, error: 'El correo debe terminar en @continental.edu.pe o @gmail.com' };
    }

    var hojas = Math.round(Number(datos.hojas) || 0);
    if (!isFinite(hojas) || hojas < 1) {
      return { ok: false, error: 'Ingresa una cantidad válida de hojas (mínimo 1).' };
    }

    var kilos = +(hojas * 0.005).toFixed(2);
    var puntosCalculados = Math.max(10, Math.round(kilos * 100));
    var aguaAhorrada = +(kilos * 12).toFixed(1);
    var esConfidencial = parseBooleanParam(datos.confidencial);

    var idTicket = datos.idTicket || ('TICKET-' + Math.floor(100000 + Math.random() * 900000));
    var codigoValidacion = datos.codigoValidacion || ('UC-' + Math.random().toString(36).substring(2, 7).toUpperCase());
    var nombre = String(datos.nombre || 'Estudiante UC').trim();
    var estacion = String(datos.puntoAcopio || 'Eco-Estación 01 · Biblioteca Central').trim();
    var ahora = new Date();

    shE.appendRow([
      idTicket, ahora, correo, nombre, estacion, hojas, kilos,
      puntosCalculados, esConfidencial ? 'Sí' : 'No',
      'Pendiente de Validación en Recepción', codigoValidacion
    ]);

    var ticket = {
      idTicket: idTicket,
      codigoValidacion: codigoValidacion,
      fecha: formatFechaLegible(ahora),
      estudiante: nombre,
      correo: correo,
      estacion: estacion,
      hojas: hojas,
      kilos: kilos,
      puntosAcreditar: puntosCalculados,
      agua: aguaAhorrada,
      confidencial: esConfidencial,
      estado: 'Pendiente de Validación en Recepción'
    };

    return {
      ok: true,
      idTicket: idTicket,
      codigoValidacion: codigoValidacion,
      kilos: kilos,
      hojas: hojas,
      puntosAcreditar: puntosCalculados,
      aguaAhorrada: aguaAhorrada,
      agua: aguaAhorrada,
      estacion: estacion,
      confidencial: esConfidencial,
      estado: 'Pendiente de Validación en Recepción',
      ticket: ticket,
      mensaje: 'Pase generado con éxito. Presenta tu código QR o código de validación en recepción para recibir tus puntos.'
    };
  } finally {
    lock.releaseLock();
  }
}

function validarEntregaRecepcion(idTicketOCodigo, kilosReales) {
  var lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    var cleanKey = String(idTicketOCodigo || '').trim().toUpperCase();
    if (!cleanKey) return { ok: false, error: 'El idTicket o código de validación es obligatorio.' };

    var ss = SpreadsheetApp.getActiveSpreadsheet();
    var sheets = asegurarEsquemaV2(ss);
    var shE = sheets.shEntregas;
    var shU = sheets.shUsuarios;

    var eData = shE.getDataRange().getValues();
    var filaEncontrada = -1;
    var rowData = null;

    for (var i = 1; i < eData.length; i++) {
      var idCol = String(eData[i][0] || '').trim().toUpperCase();
      var codeCol = String(eData[i][10] || '').trim().toUpperCase();
      if (idCol === cleanKey || (codeCol && codeCol === cleanKey)) {
        filaEncontrada = i + 1;
        rowData = eData[i];
        break;
      }
    }

    if (filaEncontrada === -1 || !rowData) return { ok: false, error: 'Ticket no encontrado.' };
    if (String(rowData[9]).trim() === 'Validado') return { ok: false, error: 'Este pase ya fue validado anteriormente.' };

    var correo = String(rowData[2]).trim().toLowerCase();
    var hojas = Number(rowData[5]) || 0;
    var kilosParam = Number(kilosReales);
    var kilosFinales = (isFinite(kilosParam) && kilosParam > 0)
      ? +kilosParam.toFixed(2)
      : (Number(rowData[6]) || +(hojas * 0.005).toFixed(2));

    var puntosFinales = Math.max(10, Math.round(kilosFinales * 100));
    var aguaFinal = +(kilosFinales * 12).toFixed(1);

    shE.getRange(filaEncontrada, 7).setValue(kilosFinales);
    shE.getRange(filaEncontrada, 8).setValue(puntosFinales);
    shE.getRange(filaEncontrada, 10).setValue('Validado');

    var uData = shU.getDataRange().getValues();
    var nuevoSaldo = null;
    var usuarioActualizado = null;
    for (var j = 1; j < uData.length; j++) {
      if (String(uData[j][0]).trim().toLowerCase() === correo) {
        nuevoSaldo = (Number(uData[j][4]) || 0) + puntosFinales;
        var nuevosKilos = +((Number(uData[j][5]) || 0) + kilosFinales).toFixed(2);
        var nuevaAgua = +((Number(uData[j][6]) || 0) + aguaFinal).toFixed(1);
        shU.getRange(j + 1, 5).setValue(nuevoSaldo);
        shU.getRange(j + 1, 6).setValue(nuevosKilos);
        shU.getRange(j + 1, 7).setValue(nuevaAgua);
        usuarioActualizado = {
          correo: correo,
          nombre: String(uData[j][2] || '').trim(),
          rol: String(uData[j][3] || 'Usuario').trim(),
          ecoPuntos: nuevoSaldo,
          ecoPoints: nuevoSaldo,
          kilos: nuevosKilos,
          agua: nuevaAgua,
          facultad: uData[j][7] ? String(uData[j][7]) : ''
        };
        break;
      }
    }

    var ticketActualizado = {
      idTicket: String(rowData[0]).trim(),
      codigoValidacion: String(rowData[10] || '').trim(),
      fecha: formatFechaLegible(rowData[1]),
      estudiante: String(rowData[3] || 'Estudiante UC').trim(),
      correo: correo,
      estacion: String(rowData[4] || '').trim(),
      hojas: hojas,
      kilos: kilosFinales,
      puntosAcreditar: puntosFinales,
      agua: aguaFinal,
      confidencial: parseBooleanParam(rowData[8]),
      estado: 'Validado'
    };

    var res = {
      ok: true,
      mensaje: '¡Entrega validada! +' + puntosFinales + ' Eco-Puntos acreditados a ' + correo + '.',
      puntosGanados: puntosFinales,
      ticket: ticketActualizado
    };
    if (nuevoSaldo !== null) res.nuevoSaldo = nuevoSaldo;
    if (usuarioActualizado) res.usuario = usuarioActualizado;
    return res;
  } finally {
    lock.releaseLock();
  }
}

// ----------------------------------------------------------------------------
// REGISTRO DE PEDIDOS CON VALIDACIÓN DE STOCK Y PRECIOS DESDE SHEETS
// ----------------------------------------------------------------------------

function registrarCanjePedido(datos) {
  var lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    var ss = SpreadsheetApp.getActiveSpreadsheet();
    var sheets = asegurarEsquemaV2(ss);
    var shU = sheets.shUsuarios;
    var shP = sheets.shPedidos;
    var shC = sheets.shCatalogo;

    var correo = String(datos.correo || '').trim().toLowerCase();
    if (!esCorreoPermitido(correo)) {
      return { ok: false, error: 'El correo debe terminar en @continental.edu.pe o @gmail.com' };
    }

    var itemsRaw = [];
    if (Array.isArray(datos.items)) {
      itemsRaw = datos.items;
    } else if (typeof datos.items === 'string' && datos.items.trim()) {
      try { itemsRaw = JSON.parse(datos.items); } catch (e) { itemsRaw = []; }
    }
    if (!itemsRaw || itemsRaw.length === 0) {
      return { ok: false, error: 'Tu carrito está vacío.' };
    }

    // Leer catálogo vivo para validar precios, disponibilidad y descontar stock
    var catalogItems = mapearCatalogo(shC, true);
    var catalogById = {};
    for (var c = 0; c < catalogItems.length; c++) {
      catalogById[catalogItems[c].id] = catalogItems[c];
    }

    var validatedItems = [];
    var stockUpdates = [];
    var subtotal = 0;

    for (var idx = 0; idx < itemsRaw.length; idx++) {
      var rawIt = itemsRaw[idx] || {};
      var itemId = String(rawIt.id || '').trim();
      var qty = Math.max(1, Math.round(Number(rawIt.qty) || 1));
      var foundProd = catalogById[itemId];

      if (foundProd) {
        if (!foundProd.active) {
          return { ok: false, error: 'El producto "' + foundProd.name + '" no está disponible actualmente.' };
        }
        if (foundProd.stock < qty) {
          return {
            ok: false,
            error: 'Stock insuficiente para "' + foundProd.name + '" (disponibles: ' + foundProd.stock + ').'
          };
        }
        subtotal += foundProd.priceSoles * qty;
        validatedItems.push({
          id: foundProd.id,
          name: foundProd.name,
          priceSoles: foundProd.priceSoles,
          qty: qty
        });
        stockUpdates.push({ rowIndex: foundProd.rowIndex, nextStock: foundProd.stock - qty });
      } else {
        var fallbackPrice = +(Number(rawIt.priceSoles) || 0).toFixed(2);
        if (fallbackPrice <= 0) {
          return { ok: false, error: 'Producto no válido en pedido: ' + itemId };
        }
        subtotal += fallbackPrice * qty;
        validatedItems.push({
          id: itemId,
          name: String(rawIt.name || itemId),
          priceSoles: fallbackPrice,
          qty: qty
        });
      }
    }

    subtotal = +subtotal.toFixed(2);
    var puntosUsados = Math.max(0, Math.floor(Number(datos.puntosUsados) || 0));
    var maxDescuentoSoles = +(subtotal * 0.5).toFixed(2);
    var maxPuntosPermitidos = Math.floor(+((maxDescuentoSoles / 0.005).toFixed(4)));
    if (puntosUsados > maxPuntosPermitidos) {
      puntosUsados = maxPuntosPermitidos;
    }

    var usuarios = shU.getDataRange().getValues();
    var nuevoSaldo = null;
    var encontrado = false;

    for (var i = 1; i < usuarios.length; i++) {
      if (String(usuarios[i][0]).trim().toLowerCase() === correo) {
        var saldoActual = Number(usuarios[i][4]) || 0;
        if (saldoActual < puntosUsados) {
          return { ok: false, error: 'Saldo insuficiente de Eco-Puntos. Tu saldo actual es de ' + saldoActual + ' pts.' };
        }
        nuevoSaldo = saldoActual - puntosUsados;
        shU.getRange(i + 1, 5).setValue(nuevoSaldo);
        encontrado = true;
        break;
      }
    }

    if (!encontrado && puntosUsados > 0) {
      return { ok: false, error: 'Usuario no registrado' };
    }

    // Descontar stock en Catalogo_Productos
    for (var su = 0; su < stockUpdates.length; su++) {
      shC.getRange(stockUpdates[su].rowIndex, 9).setValue(stockUpdates[su].nextStock);
    }

    var cfg = leerConfiguracionWeb(sheets.shConfig);
    var metodoEntregaRaw = String(datos.metodoEntrega || '').trim();
    var esEnvio = metodoEntregaRaw.toLowerCase().indexOf('domicilio') !== -1 || metodoEntregaRaw.toLowerCase() === 'envio';
    var metodoEntrega = esEnvio ? 'Envío a Domicilio' : 'Recojo en Campus';
    var shippingCost = esEnvio ? cfg.shippingCostSoles : 0;
    var discountSoles = Math.min(maxDescuentoSoles, +(puntosUsados * 0.005).toFixed(2));
    var montoFinal = +Math.max(0, subtotal - discountSoles + shippingCost).toFixed(2);

    var idPedido = 'PED-' + Math.floor(10000 + Math.random() * 90000);
    var ahora = new Date();
    var direccionEnvio = String(datos.direccionEnvio || datos.puntoRecojoCampus || 'Campus UC San Jerónimo').trim();
    var metodoPago = String(datos.metodoPago || 'Yape / Plin').trim();
    var paymentKey = String(datos.paymentKey || '').trim().toLowerCase();
    if (paymentKey === 'tarjeta' || metodoPago.toLowerCase().indexOf('tarjeta') !== -1) {
      return { ok: false, error: 'Método de pago con tarjeta deshabilitado. Selecciona Yape / Plin o Pago en Campus.' };
    }
    var esYape = paymentKey === 'yape' || metodoPago.toLowerCase().indexOf('yape') !== -1;
    var payerName = String(datos.payerName || '').trim();
    var payerPhone = String(datos.payerPhone || '').trim();
    if (esYape && (!payerName || payerPhone.length < 7)) {
      return { ok: false, error: 'Para pagos con Yape ingresa tu nombre completo y teléfono.' };
    }
    var trackingMapUrl = String(datos.trackingMapUrl || '').trim();

    if (!trackingMapUrl) {
      trackingMapUrl = esEnvio
        ? 'https://www.google.com/maps/dir/?api=1&origin=-13.55621,-71.85640&destination=' + encodeURIComponent(direccionEnvio + ', Cusco, Peru')
        : 'https://www.google.com/maps/dir/?api=1&destination=-13.55621,-71.85640';
    }

    var estadoPedido = esYape
      ? 'Pendiente de Verificación de Pago'
      : (esEnvio ? 'Pendiente de Despacho' : 'Listo para recojo en Campus');

    var nombre = String(datos.nombre || 'Estudiante UC').trim();
    var productosResumen = validatedItems.map(function (it) { return it.qty + 'x ' + it.name; }).join(', ');

    var detalleMeta = {
      items: validatedItems,
      subtotal: subtotal,
      discountSoles: discountSoles,
      shippingCost: shippingCost,
      pickupPoint: String(datos.puntoRecojoCampus || direccionEnvio).trim(),
      payerName: payerName,
      payerPhone: payerPhone,
      trackingMapUrl: trackingMapUrl
    };

    shP.appendRow([
      idPedido, ahora, correo, nombre, productosResumen,
      puntosUsados, montoFinal, metodoPago, metodoEntrega,
      direccionEnvio, estadoPedido, JSON.stringify(detalleMeta)
    ]);

    var receipt = {
      orderId: idPedido,
      buyer: nombre,
      email: correo,
      items: validatedItems,
      subtotal: subtotal,
      pointsUsed: puntosUsados,
      discountSoles: discountSoles,
      shippingCost: shippingCost,
      finalPaid: montoFinal,
      deliveryMode: metodoEntrega,
      deliveryDetail: direccionEnvio,
      method: metodoPago,
      pickupPoint: detalleMeta.pickupPoint,
      date: formatFechaLegible(ahora),
      status: estadoPedido,
      payerName: payerName,
      payerPhone: payerPhone,
      trackingMapUrl: trackingMapUrl
    };

    var res = { ok: true, idPedido: idPedido, receipt: receipt };
    if (nuevoSaldo !== null) {
      res.nuevoSaldo = nuevoSaldo;
      res.ecoPuntos = nuevoSaldo;
      res.ecoPoints = nuevoSaldo;
    }
    return res;
  } finally {
    lock.releaseLock();
  }
}

function actualizarEstadoPedidoInterno(idPedido, nuevoEstado, trackingMapUrl) {
  var lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    var cleanId = String(idPedido || '').trim().toUpperCase();
    var cleanEstado = String(nuevoEstado || '').trim();
    if (!cleanId || !cleanEstado) {
      return { ok: false, error: 'El ID del pedido y el nuevo estado son obligatorios.' };
    }

    var ss = SpreadsheetApp.getActiveSpreadsheet();
    var sheets = asegurarEsquemaV2(ss);
    var shP = sheets.shPedidos;
    var pData = shP.getDataRange().getValues();

    for (var i = 1; i < pData.length; i++) {
      if (String(pData[i][0] || '').trim().toUpperCase() === cleanId) {
        shP.getRange(i + 1, 11).setValue(cleanEstado);
        if (trackingMapUrl !== undefined && String(trackingMapUrl).trim() !== '') {
          var meta = {};
          if (pData[i].length > 11 && pData[i][11]) {
            try { meta = JSON.parse(String(pData[i][11])) || {}; } catch (e) { meta = {}; }
          }
          meta.trackingMapUrl = String(trackingMapUrl).trim();
          shP.getRange(i + 1, 12).setValue(JSON.stringify(meta));
        }
        return { ok: true, mensaje: 'Pedido ' + cleanId + ' actualizado a "' + cleanEstado + '".' };
      }
    }
    return { ok: false, error: 'Pedido ' + cleanId + ' no encontrado.' };
  } finally {
    lock.releaseLock();
  }
}

// ----------------------------------------------------------------------------
// CONSULTAS DE ENTREGAS, PEDIDOS Y ESTADO GLOBAL
// ----------------------------------------------------------------------------

function mapearEntregas(eData, correo) {
  var totalHojasGlobal = 0;
  var lista = [];
  var filterEmail = correo === null ? null : String(correo || '').trim().toLowerCase();

  for (var j = 1; j < eData.length; j++) {
    var hojas = Number(eData[j][5]) || 0;
    totalHojasGlobal += hojas;
    var rowCorreo = String(eData[j][2] || '').trim().toLowerCase();
    if (filterEmail === null || (filterEmail && rowCorreo === filterEmail)) {
      var kilos = +(Number(eData[j][6]) || 0).toFixed(2);
      var puntos = Number(eData[j][7]) || 0;
      lista.unshift({
        idTicket: String(eData[j][0] || ''),
        id: String(eData[j][0] || ''),
        codigoValidacion: String(eData[j][10] || ''),
        fecha: formatFechaLegible(eData[j][1]),
        estudiante: String(eData[j][3] || 'Estudiante UC'),
        correo: rowCorreo,
        estacion: String(eData[j][4] || ''),
        puntoAcopio: String(eData[j][4] || ''),
        hojas: hojas,
        kilos: kilos,
        puntosAcreditar: puntos,
        puntosGanados: puntos,
        agua: +(kilos * 12).toFixed(1),
        confidencial: parseBooleanParam(eData[j][8]),
        estado: String(eData[j][9] || 'Pendiente de Validación en Recepción')
      });
    }
  }

  return { lista: lista, totalHojasGlobal: totalHojasGlobal };
}

function mapearPedidos(pData, correo) {
  var lista = [];
  var filterEmail = correo === null ? null : String(correo || '').trim().toLowerCase();

  for (var k = 1; k < pData.length; k++) {
    var rowCorreo = String(pData[k][2] || '').trim().toLowerCase();
    if (filterEmail === null || (filterEmail && rowCorreo === filterEmail)) {
      var meta = {};
      if (pData[k].length > 11 && pData[k][11]) {
        try { meta = JSON.parse(String(pData[k][11])) || {}; } catch (e) { meta = {}; }
      }
      var puntosUsados = Number(pData[k][5]) || 0;
      var montoFinal = +(Number(pData[k][6]) || 0).toFixed(2);
      var metodoEntrega = String(pData[k][8] || 'Recojo en Campus');
      var esEnvio = metodoEntrega.toLowerCase().indexOf('domicilio') !== -1;
      var direccion = String(pData[k][9] || '');

      lista.unshift({
        orderId: String(pData[k][0] || ''),
        idPedido: String(pData[k][0] || ''),
        buyer: String(pData[k][3] || ''),
        email: rowCorreo,
        productosResumen: String(pData[k][4] || ''),
        items: Array.isArray(meta.items) ? meta.items : [],
        subtotal: isFinite(Number(meta.subtotal)) ? +(Number(meta.subtotal)).toFixed(2) : montoFinal,
        pointsUsed: puntosUsados,
        discountSoles: isFinite(Number(meta.discountSoles)) ? +(Number(meta.discountSoles)).toFixed(2) : +(puntosUsados * 0.005).toFixed(2),
        shippingCost: isFinite(Number(meta.shippingCost)) ? +(Number(meta.shippingCost)).toFixed(2) : (esEnvio ? 3.0 : 0),
        finalPaid: montoFinal,
        deliveryMode: esEnvio ? 'Envío a Domicilio' : 'Recojo en Campus',
        deliveryDetail: direccion,
        method: String(pData[k][7] || 'Yape / Plin'),
        pickupPoint: String(meta.pickupPoint || direccion || 'Campus UC San Jerónimo'),
        date: formatFechaLegible(pData[k][1]),
        status: String(pData[k][10] || 'Confirmado'),
        payerName: String(meta.payerName || ''),
        payerPhone: String(meta.payerPhone || ''),
        trackingMapUrl: String(meta.trackingMapUrl || '')
      });
    }
  }

  return lista;
}

function obtenerEntregas(correo) {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var sheets = asegurarEsquemaV2(ss);
  var eData = sheets.shEntregas.getDataRange().getValues();
  var mapped = mapearEntregas(eData, correo || null);
  return { ok: true, misEntregas: mapped.lista.slice(0, 50) };
}

function obtenerPedidos(correo) {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var sheets = asegurarEsquemaV2(ss);
  var pData = sheets.shPedidos.getDataRange().getValues();
  var pedidos = mapearPedidos(pData, correo || null);
  return { ok: true, misPedidos: pedidos.slice(0, 50) };
}

function obtenerEstadoGlobal(correo) {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var sheets = asegurarEsquemaV2(ss);

  var uData = sheets.shUsuarios.getDataRange().getValues();
  var usuario = null;
  var totalKilosGlobal = 0;
  var totalAguaGlobal = 0;
  var cleanCorreo = String(correo || '').trim().toLowerCase();

  for (var i = 1; i < uData.length; i++) {
    totalKilosGlobal += Number(uData[i][5]) || 0;
    totalAguaGlobal += Number(uData[i][6]) || 0;
    if (cleanCorreo && String(uData[i][0]).trim().toLowerCase() === cleanCorreo) {
      usuario = construirUsuarioDesdeFila(uData[i]);
    }
  }

  var eData = sheets.shEntregas.getDataRange().getValues();
  var entregasMapped = mapearEntregas(eData, cleanCorreo || '__none__');

  var misPedidos = [];
  if (cleanCorreo) {
    var pData = sheets.shPedidos.getDataRange().getValues();
    misPedidos = mapearPedidos(pData, cleanCorreo);
  }

  var catalogoActivo = mapearCatalogo(sheets.shCatalogo, false);
  var configWeb = leerConfiguracionWeb(sheets.shConfig);
  var resolvedKg = configWeb.paperRecycledKg !== null ? configWeb.paperRecycledKg : +totalKilosGlobal.toFixed(1);

  return {
    ok: true,
    usuario: usuario,
    misEntregas: cleanCorreo ? entregasMapped.lista.slice(0, 20) : [],
    misPedidos: cleanCorreo ? misPedidos.slice(0, 20) : [],
    catalogo: catalogoActivo,
    configWeb: configWeb,
    metricasGlobales: {
      totalKg: resolvedKg,
      totalHojas: entregasMapped.totalHojasGlobal,
      totalAgua: Math.round(totalAguaGlobal),
      arboles: Math.max(4, Math.round(resolvedKg / 38)),
      activeUsers: Math.max(0, uData.length - 1)
    }
  };
}

// ----------------------------------------------------------------------------
// CONSOLA ADMIN DE GOOGLE APPS SCRIPT (google.script.run DESDE Index.html)
// TODA OPERACIÓN EXIGE TOKEN DE SESIÓN ADMIN VERIFICADO EN CacheService
// ----------------------------------------------------------------------------

function verificarSesionAdmin(token) {
  var clean = String(token || '').trim();
  if (!clean) return null;
  var raw = CacheService.getScriptCache().get('ADMIN_SESSION_' + clean);
  if (!raw) return null;
  try {
    return JSON.parse(raw);
  } catch (e) {
    return null;
  }
}

function adminConstruirPanelDatos(ss) {
  var sheets = asegurarEsquemaV2(ss);

  // Usuarios
  var uData = sheets.shUsuarios.getDataRange().getValues();
  var usuarios = [];
  var totalEcoPuntos = 0;
  var totalKilos = 0;
  var totalAgua = 0;
  for (var i = 1; i < uData.length; i++) {
    var u = construirUsuarioDesdeFila(uData[i]);
    if (!u.correo) continue;
    totalEcoPuntos += u.ecoPuntos;
    totalKilos += u.kilos;
    totalAgua += u.agua;
    usuarios.push(u);
  }

  // Productos (todos, activos e inactivos)
  var productos = mapearCatalogo(sheets.shCatalogo, true);
  var productosStockBajo = 0;
  var productosActivos = 0;
  for (var p = 0; p < productos.length; p++) {
    if (productos[p].active) {
      productosActivos++;
      if (productos[p].stock <= 5) productosStockBajo++;
    }
  }

  // Pedidos (todos, más recientes primero)
  var pData = sheets.shPedidos.getDataRange().getValues();
  var pedidos = mapearPedidos(pData, null);
  var ingresosSoles = 0;
  var pedidosPendientes = 0;
  var pagosPorVerificar = 0;
  for (var k = 0; k < pedidos.length; k++) {
    var stRaw = String(pedidos[k].status || '');
    var stLower = stRaw.toLowerCase();
    if (stLower.indexOf('cancel') === -1 && stLower.indexOf('rechaz') === -1 && stLower.indexOf('verificación de pago') === -1) {
      ingresosSoles += pedidos[k].finalPaid;
    }
    if (stRaw === 'Pendiente de Verificación de Pago') {
      pagosPorVerificar++;
    }
    if (stLower.indexOf('pendiente') !== -1 || stLower.indexOf('prepar') !== -1 || stLower.indexOf('camino') !== -1) {
      pedidosPendientes++;
    }
  }

  // Entregas (todas, más recientes primero)
  var eData = sheets.shEntregas.getDataRange().getValues();
  var entregasMapped = mapearEntregas(eData, null);
  var entregasPendientes = 0;
  for (var e = 0; e < entregasMapped.lista.length; e++) {
    if (entregasMapped.lista[e].estado !== 'Validado') {
      entregasPendientes++;
    }
  }

  var configWeb = leerConfiguracionWeb(sheets.shConfig);
  var resolvedKg = configWeb.paperRecycledKg !== null ? configWeb.paperRecycledKg : +totalKilos.toFixed(1);

  return {
    resumen: {
      totalUsuarios: usuarios.length,
      totalEcoPuntosCirculacion: totalEcoPuntos,
      totalKilos: resolvedKg,
      totalHojas: entregasMapped.totalHojasGlobal,
      totalAgua: Math.round(totalAgua),
      totalPedidos: pedidos.length,
      pedidosPendientes: pedidosPendientes,
      pagosPorVerificar: pagosPorVerificar,
      ingresosSoles: +ingresosSoles.toFixed(2),
      entregasPendientes: entregasPendientes,
      productosTotal: productos.length,
      productosActivos: productosActivos,
      productosStockBajo: productosStockBajo
    },
    productos: productos,
    pedidos: pedidos,
    usuarios: usuarios,
    entregas: entregasMapped.lista,
    configWeb: configWeb
  };
}

function adminLogin(correo, pin) {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var sheets = asegurarEsquemaV2(ss);
  var uData = sheets.shUsuarios.getDataRange().getValues();

  var cleanCorreo = String(correo || '').trim().toLowerCase();
  var cleanPin = String(pin || '').trim();
  if (!cleanCorreo || !cleanPin) {
    return { ok: false, error: 'Ingresa tu correo de administrador y tu PIN.' };
  }

  for (var i = 1; i < uData.length; i++) {
    var emailFila = String(uData[i][0] || '').trim().toLowerCase();
    if (emailFila === cleanCorreo) {
      var pinGuardado = String(uData[i][1] !== undefined && uData[i][1] !== null ? uData[i][1] : '').trim();
      var rolFila = String(uData[i][3] || '').trim();
      if (rolFila.toLowerCase().indexOf('admin') === -1) {
        return { ok: false, error: 'Tu cuenta no tiene rol Admin en la hoja Usuarios.' };
      }
      if (!pinGuardado || pinGuardado !== cleanPin) {
        return { ok: false, error: 'PIN de administrador incorrecto.' };
      }

      var token = Utilities.getUuid();
      var adminProfile = construirUsuarioDesdeFila(uData[i]);
      CacheService.getScriptCache().put(
        'ADMIN_SESSION_' + token,
        JSON.stringify(adminProfile),
        21600
      );

      return {
        ok: true,
        token: token,
        admin: adminProfile,
        dashboard: adminConstruirPanelDatos(ss)
      };
    }
  }

  return { ok: false, error: 'Cuenta de administrador no encontrada.' };
}

function adminCheckSession(token) {
  var session = verificarSesionAdmin(token);
  if (!session) return { ok: false };
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  return {
    ok: true,
    admin: session,
    dashboard: adminConstruirPanelDatos(ss)
  };
}

function adminLogout(token) {
  var clean = String(token || '').trim();
  if (clean) CacheService.getScriptCache().remove('ADMIN_SESSION_' + clean);
  return { ok: true };
}

function adminObtenerPanel(token) {
  var session = verificarSesionAdmin(token);
  if (!session) return { ok: false, authError: true, error: 'Sesión expirada. Vuelve a iniciar sesión.' };
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  return { ok: true, dashboard: adminConstruirPanelDatos(ss) };
}

function adminGuardarProducto(token, payload) {
  var session = verificarSesionAdmin(token);
  if (!session) return { ok: false, authError: true, error: 'Sesión expirada.' };

  var lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    var ss = SpreadsheetApp.getActiveSpreadsheet();
    var sheets = asegurarEsquemaV2(ss);
    var shC = sheets.shCatalogo;

    var name = String((payload && payload.name) || '').trim();
    if (name.length < 2) return { ok: false, error: 'El nombre del producto es obligatorio.' };

    var priceSoles = +(Number(payload.priceSoles) || 0).toFixed(2);
    if (!isFinite(priceSoles) || priceSoles <= 0) {
      return { ok: false, error: 'El precio en Soles debe ser mayor a 0.' };
    }

    var stock = Math.max(0, Math.round(Number(payload.stock) || 0));
    var pointsCost = Number(payload.pointsCost) > 0 ? Math.round(Number(payload.pointsCost)) : Math.round(priceSoles * 100);
    var category = String(payload.category || 'Libretas & Estudio').trim();
    var subtitle = String(payload.subtitle || 'Edición Circular UC Cusco').trim();
    var waterSaved = String(payload.waterSaved || '10L de agua').trim();
    var seedType = String(payload.seedType || 'Semillas nativas').trim();
    var badge = String(payload.badge || 'Nuevo').trim();
    var accentColor = String(payload.accentColor || '#10b981').trim();
    var imageUrl = String(payload.imageUrl || '/images/products/libreta-kuskalla.jpg').trim();
    var description = String(payload.description || '').trim();
    var activeStr = parseBooleanParam(payload.active !== undefined ? payload.active : true) ? 'Sí' : 'No';

    var specsArr = Array.isArray(payload.specs)
      ? payload.specs
      : String(payload.specsText || '').split(/\r?\n/).map(function (s) { return s.trim(); }).filter(Boolean);
    if (specsArr.length === 0) specsArr = ['Elaborado artesanalmente en UC Cusco'];

    var rawId = String(payload.id || '').trim();
    var data = shC.getDataRange().getValues();
    var rowTarget = -1;

    if (rawId) {
      for (var i = 1; i < data.length; i++) {
        if (String(data[i][0] || '').trim() === rawId) {
          rowTarget = i + 1;
          break;
        }
      }
    }

    var finalId = rawId;
    if (!finalId) {
      var slug = name.toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_+|_+$/g, '').slice(0, 18);
      finalId = 'prod_' + (slug || 'item') + '_' + Math.floor(100 + Math.random() * 900);
    }

    var rowValues = [
      finalId, name, subtitle, category, priceSoles, pointsCost,
      waterSaved, seedType, stock, badge, accentColor, imageUrl,
      description, JSON.stringify(specsArr), activeStr
    ];

    if (rowTarget !== -1) {
      shC.getRange(rowTarget, 1, 1, 15).setValues([rowValues]);
    } else {
      shC.appendRow(rowValues);
    }

    return {
      ok: true,
      mensaje: rowTarget !== -1 ? 'Producto actualizado en el catálogo web.' : 'Producto nuevo publicado en Vercel.',
      dashboard: adminConstruirPanelDatos(ss)
    };
  } finally {
    lock.releaseLock();
  }
}

function adminAjustarStock(token, idProducto, nuevoStock) {
  var session = verificarSesionAdmin(token);
  if (!session) return { ok: false, authError: true, error: 'Sesión expirada.' };

  var lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    var cleanId = String(idProducto || '').trim();
    var stock = Math.max(0, Math.round(Number(nuevoStock)));
    if (!cleanId || !isFinite(stock)) return { ok: false, error: 'Stock inválido.' };

    var ss = SpreadsheetApp.getActiveSpreadsheet();
    var sheets = asegurarEsquemaV2(ss);
    var shC = sheets.shCatalogo;
    var data = shC.getDataRange().getValues();

    for (var i = 1; i < data.length; i++) {
      if (String(data[i][0] || '').trim() === cleanId) {
        shC.getRange(i + 1, 9).setValue(stock);
        return {
          ok: true,
          mensaje: 'Stock actualizado a ' + stock + ' unidades.',
          dashboard: adminConstruirPanelDatos(ss)
        };
      }
    }
    return { ok: false, error: 'Producto no encontrado.' };
  } finally {
    lock.releaseLock();
  }
}

function adminToggleProducto(token, idProducto, activo) {
  var session = verificarSesionAdmin(token);
  if (!session) return { ok: false, authError: true, error: 'Sesión expirada.' };

  var lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    var ss = SpreadsheetApp.getActiveSpreadsheet();
    var sheets = asegurarEsquemaV2(ss);
    var shC = sheets.shCatalogo;
    var data = shC.getDataRange().getValues();
    for (var i = 1; i < data.length; i++) {
      if (String(data[i][0] || '').trim() === String(idProducto || '').trim()) {
        shC.getRange(i + 1, 15).setValue(parseBooleanParam(activo) ? 'Sí' : 'No');
        return {
          ok: true,
          mensaje: parseBooleanParam(activo) ? 'Producto visible en la tienda.' : 'Producto ocultado de la tienda.',
          dashboard: adminConstruirPanelDatos(ss)
        };
      }
    }
    return { ok: false, error: 'Producto no encontrado.' };
  } finally {
    lock.releaseLock();
  }
}

function adminEliminarProducto(token, idProducto) {
  var session = verificarSesionAdmin(token);
  if (!session) return { ok: false, authError: true, error: 'Sesión expirada.' };

  var lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    var ss = SpreadsheetApp.getActiveSpreadsheet();
    var sheets = asegurarEsquemaV2(ss);
    var shC = sheets.shCatalogo;
    var data = shC.getDataRange().getValues();
    for (var i = 1; i < data.length; i++) {
      if (String(data[i][0] || '').trim() === String(idProducto || '').trim()) {
        shC.deleteRow(i + 1);
        return {
          ok: true,
          mensaje: 'Producto eliminado del catálogo.',
          dashboard: adminConstruirPanelDatos(ss)
        };
      }
    }
    return { ok: false, error: 'Producto no encontrado.' };
  } finally {
    lock.releaseLock();
  }
}

function adminSumarPuntos(token, correo, deltaPuntos) {
  var session = verificarSesionAdmin(token);
  if (!session) return { ok: false, authError: true, error: 'Sesión expirada.' };
  var res = sumarPuntosUsuarioInterno(correo, deltaPuntos);
  if (!res.ok) return res;
  res.dashboard = adminConstruirPanelDatos(SpreadsheetApp.getActiveSpreadsheet());
  return res;
}

function adminActualizarRolUsuario(token, correo, nuevoRol, facultad) {
  var session = verificarSesionAdmin(token);
  if (!session) return { ok: false, authError: true, error: 'Sesión expirada.' };

  var lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    var cleanCorreo = String(correo || '').trim().toLowerCase();
    var ss = SpreadsheetApp.getActiveSpreadsheet();
    var sheets = asegurarEsquemaV2(ss);
    var shU = sheets.shUsuarios;
    var uData = shU.getDataRange().getValues();

    for (var i = 1; i < uData.length; i++) {
      if (String(uData[i][0] || '').trim().toLowerCase() === cleanCorreo) {
        if (nuevoRol) shU.getRange(i + 1, 4).setValue(String(nuevoRol).trim());
        if (facultad !== undefined) shU.getRange(i + 1, 8).setValue(String(facultad).trim());
        return {
          ok: true,
          mensaje: 'Perfil de ' + cleanCorreo + ' actualizado.',
          dashboard: adminConstruirPanelDatos(ss)
        };
      }
    }
    return { ok: false, error: 'Usuario no encontrado.' };
  } finally {
    lock.releaseLock();
  }
}

function adminCrearUsuario(token, payload) {
  var session = verificarSesionAdmin(token);
  if (!session) return { ok: false, authError: true, error: 'Sesión expirada.' };

  var reg = registrarUsuario(payload);
  if (!reg.ok) return reg;

  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var sheets = asegurarEsquemaV2(ss);
  var shU = sheets.shUsuarios;
  var correo = String(payload.correo || '').trim().toLowerCase();
  var uData = shU.getDataRange().getValues();
  for (var i = 1; i < uData.length; i++) {
    if (String(uData[i][0] || '').trim().toLowerCase() === correo) {
      if (payload.rol) shU.getRange(i + 1, 4).setValue(String(payload.rol).trim());
      if (payload.ecoPuntos !== undefined && isFinite(Number(payload.ecoPuntos))) {
        shU.getRange(i + 1, 5).setValue(Math.max(0, Math.round(Number(payload.ecoPuntos))));
      }
      break;
    }
  }
  return {
    ok: true,
    mensaje: 'Usuario registrado correctamente.',
    dashboard: adminConstruirPanelDatos(ss)
  };
}

function adminValidarEntrega(token, idTicket, kilosReales) {
  var session = verificarSesionAdmin(token);
  if (!session) return { ok: false, authError: true, error: 'Sesión expirada.' };
  var res = validarEntregaRecepcion(idTicket, kilosReales);
  if (!res.ok) return res;
  res.dashboard = adminConstruirPanelDatos(SpreadsheetApp.getActiveSpreadsheet());
  return res;
}

function adminActualizarPedido(token, idPedido, nuevoEstado, trackingMapUrl) {
  var session = verificarSesionAdmin(token);
  if (!session) return { ok: false, authError: true, error: 'Sesión expirada.' };
  var res = actualizarEstadoPedidoInterno(idPedido, nuevoEstado, trackingMapUrl);
  if (!res.ok) return res;
  res.dashboard = adminConstruirPanelDatos(SpreadsheetApp.getActiveSpreadsheet());
  return res;
}

function adminVerificarPago(token, idPedido, aprobado, trackingMapUrl) {
  var session = verificarSesionAdmin(token);
  if (!session) return { ok: false, authError: true, error: 'Sesión expirada.' };

  var lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    var cleanId = String(idPedido || '').trim().toUpperCase();
    var ss = SpreadsheetApp.getActiveSpreadsheet();
    var sheets = asegurarEsquemaV2(ss);
    var shP = sheets.shPedidos;
    var pData = shP.getDataRange().getValues();

    for (var i = 1; i < pData.length; i++) {
      if (String(pData[i][0] || '').trim().toUpperCase() === cleanId) {
        var estadoActual = String(pData[i][10] || '').trim();
        if (estadoActual !== 'Pendiente de Verificación de Pago') {
          return { ok: false, error: 'Este pedido ya fue procesado (' + estadoActual + ').' };
        }

        var meta = {};
        if (pData[i].length > 11 && pData[i][11]) {
          try { meta = JSON.parse(String(pData[i][11])) || {}; } catch (e) { meta = {}; }
        }
        var esEnvio = String(pData[i][8] || '').toLowerCase().indexOf('domicilio') !== -1;

        if (aprobado) {
          var nextStatus = esEnvio ? 'Pago Verificado · En preparación' : 'Listo para recojo en Campus';
          if (trackingMapUrl && String(trackingMapUrl).trim()) {
            meta.trackingMapUrl = String(trackingMapUrl).trim();
            shP.getRange(i + 1, 12).setValue(JSON.stringify(meta));
          }
          shP.getRange(i + 1, 11).setValue(nextStatus);
          return {
            ok: true,
            mensaje: 'Pago confirmado para ' + cleanId + '. Estado: "' + nextStatus + '".',
            dashboard: adminConstruirPanelDatos(ss)
          };
        } else {
          // Rechazado: reembolsar EcoPuntos y restaurar Stock
          var correo = String(pData[i][2] || '').trim().toLowerCase();
          var ptsUsados = Math.max(0, Math.round(Number(pData[i][5]) || 0));
          if (ptsUsados > 0 && correo) {
            var uData = sheets.shUsuarios.getDataRange().getValues();
            for (var u = 1; u < uData.length; u++) {
              if (String(uData[u][0] || '').trim().toLowerCase() === correo) {
                var currPts = Number(uData[u][4]) || 0;
                sheets.shUsuarios.getRange(u + 1, 5).setValue(currPts + ptsUsados);
                break;
              }
            }
          }
          var items = Array.isArray(meta.items) ? meta.items : [];
          if (items.length > 0) {
            var cData = sheets.shCatalogo.getDataRange().getValues();
            for (var it = 0; it < items.length; it++) {
              var itemId = String(items[it].id || '').trim();
              var qty = Math.max(0, Math.round(Number(items[it].qty) || 0));
              for (var r = 1; r < cData.length; r++) {
                if (String(cData[r][0] || '').trim() === itemId) {
                  var currStk = Math.max(0, Math.round(Number(cData[r][8]) || 0));
                  sheets.shCatalogo.getRange(r + 1, 9).setValue(currStk + qty);
                  break;
                }
              }
            }
          }
          shP.getRange(i + 1, 11).setValue('Pago Rechazado');
          return {
            ok: true,
            mensaje: 'Pago rechazado para ' + cleanId + '. Se devolvieron Eco-Puntos y stock automáticamente.',
            dashboard: adminConstruirPanelDatos(ss)
          };
        }
      }
    }
    return { ok: false, error: 'Pedido ' + cleanId + ' no encontrado.' };
  } finally {
    lock.releaseLock();
  }
}

function adminGuardarConfig(token, cfg) {
  var session = verificarSesionAdmin(token);
  if (!session) return { ok: false, authError: true, error: 'Sesión expirada.' };

  var lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    var ss = SpreadsheetApp.getActiveSpreadsheet();
    var sheets = asegurarEsquemaV2(ss);
    var shCfg = sheets.shConfig;
    var data = shCfg.getDataRange().getValues();

    var rawPaper = cfg.paperRecycledKg !== undefined && cfg.paperRecycledKg !== null && String(cfg.paperRecycledKg).trim() !== ''
      ? String(Math.max(0, +(Number(cfg.paperRecycledKg)).toFixed(1)))
      : '';

    var updates = {
      hero_kicker: String(cfg.heroKicker || 'UC Cusco · Economía Circular · Studio C505').trim(),
      hero_announcement: String(cfg.heroAnnouncement || '').trim(),
      shipping_cost_soles: String(Math.max(0, Number(cfg.shippingCostSoles !== undefined ? cfg.shippingCostSoles : 1.5))),
      yape_number: String(cfg.yapeNumber || '984 505 202').trim(),
      paper_recycled_kg: rawPaper,
      whatsapp_phone: String(cfg.whatsappPhone || '51972213867').trim(),
      social_tiktok: String(cfg.socialTikTok || 'https://www.tiktok.com/@papelconproposito.uc').trim(),
      social_instagram: String(cfg.socialInstagram || 'https://www.instagram.com/papelconproposito.uc/').trim(),
      social_facebook: String(cfg.socialFacebook || 'https://www.facebook.com/papelconproposito.uc').trim(),
      vercel_url: String(cfg.vercelUrl || 'https://papel-con-proposito.vercel.app').trim(),
      campus_stations_json: JSON.stringify(Array.isArray(cfg.stations) ? cfg.stations : DEFAULT_STATIONS_CONFIG)
    };

    var foundKeys = {};
    for (var i = 1; i < data.length; i++) {
      var key = String(data[i][0] || '').trim();
      if (updates.hasOwnProperty(key)) {
        shCfg.getRange(i + 1, 2).setValue(updates[key]);
        foundKeys[key] = true;
      }
    }

    for (var k in updates) {
      if (updates.hasOwnProperty(k) && !foundKeys[k]) {
        shCfg.appendRow([k, updates[k], 'Configurado desde Consola Admin']);
      }
    }

    return {
      ok: true,
      mensaje: 'Configuración de la página principal en Vercel actualizada.',
      dashboard: adminConstruirPanelDatos(ss)
    };
  } finally {
    lock.releaseLock();
  }
}
