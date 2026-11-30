// ============================================================================
// MOTOR DE BASE DE DATOS Y API - PAPEL CON PROPÓSITO (UNIVERSIDAD CONTINENTAL CUSCO)
// GRUPO C505 - VERSIÓN FINAL PRODUCCIÓN (COMPATIBLE CON HOJAS V1 Y V2 EN VERCEL)
// ============================================================================

/**
 * Agrega el menú administrativo dentro de Google Sheets para el creador/recepción.
 */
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
    // Ignorar si se ejecuta fuera del contexto UI de Sheets
  }
}

function menuActualizarEstructuraV2() {
  inicializarBaseDeDatos();
  SpreadsheetApp.getUi().alert(
    'Estructura actualizada',
    'Las pestañas Usuarios, Historial_Entregas y Pedidos_Canjes (incluyendo Detalle_JSON) están listas para la versión final.',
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

  var delta = Number(respPts.getResponseText());
  var res = sumarPuntosUsuarioInterno(correo, delta);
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
    'Si pesaste un monto distinto en kg (ej. 1.5), escríbelo. Déjalo vacío para usar el estimado del ticket:',
    ui.ButtonSet.OK_CANCEL
  );
  if (respKilos.getSelectedButton() !== ui.Button.OK) return;

  var rawKg = String(respKilos.getResponseText() || '').trim();
  var kilosReales = rawKg ? Number(rawKg) : undefined;
  var res = validarEntregaRecepcion(ticketId, kilosReales);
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
    'Ejemplo: En preparación · Listo para recojo en Campus · En camino · Entregado',
    ui.ButtonSet.OK_CANCEL
  );
  if (respEstado.getSelectedButton() !== ui.Button.OK) return;

  var nuevoEstado = String(respEstado.getResponseText() || '').trim();
  var res = actualizarEstadoPedidoInterno(idPedido, nuevoEstado);
  ui.alert(res.ok ? 'Pedido actualizado' : 'Error', res.ok ? res.mensaje : res.error, ui.ButtonSet.OK);
}

// ----------------------------------------------------------------------------
// INICIALIZACIÓN Y MIGRACIÓN AUTOMÁTICA V1 -> V2 (NO BORRA DATOS EXISTENTES)
// ----------------------------------------------------------------------------

function asegurarEsquemaV2(ss) {
  // 1. Tabla: Usuarios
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
    if (shUsuarios.getLastColumn() < 8) {
      shUsuarios.getRange(1, 8).setValue('Facultad');
    }
    if (shUsuarios.getLastColumn() < 9) {
      shUsuarios.getRange(1, 9).setValue('Fecha_Registro');
    }
  }

  // 2. Tabla: Historial_Entregas
  var shEntregas = ss.getSheetByName('Historial_Entregas');
  if (!shEntregas) {
    shEntregas = ss.insertSheet('Historial_Entregas');
    shEntregas.appendRow([
      'ID_Entrega', 'Fecha', 'Correo', 'Nombre', 'Punto_Acopio',
      'Hojas', 'Kilos', 'Puntos_Ganados', 'Confidencial', 'Estado', 'Codigo_Validacion'
    ]);
  }

  // 3. Tabla: Pedidos_Canjes (añade Detalle_JSON en columna L si viene de la v1)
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

  return { shUsuarios: shUsuarios, shEntregas: shEntregas, shPedidos: shPedidos };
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
    facultad: row[7] ? String(row[7]) : ''
  };
}

// ----------------------------------------------------------------------------
// PUNTOS DE ENTRADA WEB / API REST DESDE VERCEL NEXT.JS
// ----------------------------------------------------------------------------

function doGet(e) {
  if (e && e.parameter && e.parameter.action) {
    return procesarPeticionAPI(e.parameter);
  }
  return ContentService.createTextOutput(
    JSON.stringify({
      ok: true,
      servicio: 'Papel con Propósito API v2 · UC Cusco',
      estado: 'En línea'
    })
  ).setMimeType(ContentService.MimeType.JSON);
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
  if (!configured || !String(configured).trim()) {
    return false;
  }
  return String(params && params.adminSecret || '').trim() === String(configured).trim();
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
        resultado = { ok: false, error: 'Se requiere ADMIN_SECRET en Script Properties.' };
      } else {
        resultado = sumarPuntosUsuarioInterno(params.correo, Number(params.deltaPuntos || params.puntos || 0));
      }
    } else if (action === 'actualizarEstadoPedido') {
      if (!validarAdminSecret(params)) {
        resultado = { ok: false, error: 'Se requiere ADMIN_SECRET en Script Properties.' };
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
// GESTIÓN DE SESIÓN Y USUARIOS INDIVIDUALES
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
        return {
          ok: true,
          usuario: construirUsuarioDesdeFila(data[i])
        };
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
    if (!correo) {
      return { ok: false, error: 'El correo electrónico es obligatorio.' };
    }

    if (!esCorreoPermitido(correo)) {
      return { ok: false, error: 'El correo debe terminar en @continental.edu.pe o @gmail.com' };
    }

    var nombre = String(datos.nombre || '').trim();
    if (!nombre) {
      return { ok: false, error: 'Por favor ingresa tu nombre y apellidos.' };
    }
    var soloLetrasRegex = /^[a-zA-ZáéíóúÁÉÍÓÚñÑüÜ\s]{2,60}$/;
    if (!soloLetrasRegex.test(nombre)) {
      return { ok: false, error: 'El nombre solo debe contener letras y espacios (sin caracteres especiales ni números).' };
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
      correo,
      pin,
      nombre,
      rol,
      puntosBienvenida,
      0,
      0,
      String(datos.facultad || '').trim(),
      new Date()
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
  var sh = sheets.shUsuarios;

  var data = sh.getDataRange().getValues();
  correo = String(correo || '').trim().toLowerCase();

  for (var i = 1; i < data.length; i++) {
    if (String(data[i][0]).trim().toLowerCase() === correo) {
      return {
        ok: true,
        usuario: construirUsuarioDesdeFila(data[i])
      };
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
          mensaje: 'Saldo de ' + cleanCorreo + ' actualizado: ' + saldoActual + ' -> ' + nuevoSaldo + ' Eco-Puntos.'
        };
      }
    }
    return { ok: false, error: 'Usuario no encontrado en la pestaña Usuarios.' };
  } finally {
    lock.releaseLock();
  }
}

// ----------------------------------------------------------------------------
// SISTEMA DE PASES Y VALIDACIÓN DE ENTREGA EN RECEPCIÓN
// REGLA: 200 HOJAS = 1 KG | 1 KG DE PAPEL = 100 ECO-PUNTOS | 12 L AGUA/KG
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
      idTicket,
      ahora,
      correo,
      nombre,
      estacion,
      hojas,
      kilos,
      puntosCalculados,
      esConfidencial ? 'Sí' : 'No',
      'Pendiente de Validación en Recepción',
      codigoValidacion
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
    if (!cleanKey) {
      return { ok: false, error: 'El idTicket o código de validación es obligatorio.' };
    }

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

    if (filaEncontrada === -1 || !rowData) {
      return { ok: false, error: 'Ticket no encontrado.' };
    }

    if (String(rowData[9]).trim() === 'Validado') {
      return { ok: false, error: 'Este pase ya fue validado anteriormente.' };
    }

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
    if (nuevoSaldo !== null) {
      res.nuevoSaldo = nuevoSaldo;
    }
    if (usuarioActualizado) {
      res.usuario = usuarioActualizado;
    }
    return res;
  } finally {
    lock.releaseLock();
  }
}

// ----------------------------------------------------------------------------
// REGISTRO Y GESTIÓN DE CANJES Y PEDIDOS
// REGLA: 100 ECO-PUNTOS = S/ 0.50 (1 PT = S/ 0.005) | MÁX. 50% DEL SUBTOTAL
// ENVÍO A DOMICILIO = S/ 3.00
// ----------------------------------------------------------------------------

function registrarCanjePedido(datos) {
  var lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    var ss = SpreadsheetApp.getActiveSpreadsheet();
    var sheets = asegurarEsquemaV2(ss);
    var shU = sheets.shUsuarios;
    var shP = sheets.shPedidos;

    var correo = String(datos.correo || '').trim().toLowerCase();
    if (!esCorreoPermitido(correo)) {
      return { ok: false, error: 'El correo debe terminar en @continental.edu.pe o @gmail.com' };
    }

    var puntosUsados = Math.max(0, Math.floor(Number(datos.puntosUsados) || 0));
    var subtotal = Number(datos.subtotal);
    if (isFinite(subtotal) && subtotal > 0) {
      var maxDescuentoSoles = +(subtotal * 0.5).toFixed(2);
      var maxPuntosPermitidos = Math.floor(+((maxDescuentoSoles / 0.005).toFixed(4)));
      if (puntosUsados > maxPuntosPermitidos) {
        puntosUsados = maxPuntosPermitidos;
      }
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

    var idPedido = 'PED-' + Math.floor(10000 + Math.random() * 90000);
    var ahora = new Date();
    var metodoEntregaRaw = String(datos.metodoEntrega || '').trim();
    var esEnvio = metodoEntregaRaw.toLowerCase().indexOf('domicilio') !== -1 || metodoEntregaRaw.toLowerCase() === 'envio';
    var metodoEntrega = esEnvio ? 'Envío a Domicilio' : 'Recojo en Campus';
    var direccionEnvio = String(datos.direccionEnvio || datos.puntoRecojoCampus || 'Campus UC San Jerónimo').trim();
    var estadoPedido = esEnvio ? 'Pendiente de Despacho' : 'Listo para recojo en Campus';
    var montoFinal = +(Number(datos.montoFinalSoles) || 0).toFixed(2);
    var metodoPago = String(datos.metodoPago || 'Yape / Plin').trim();
    var nombre = String(datos.nombre || 'Estudiante UC').trim();
    var productosResumen = String(datos.productosResumen || 'Productos Papel con Propósito').trim();

    var itemsList = [];
    if (Array.isArray(datos.items)) {
      itemsList = datos.items;
    } else if (typeof datos.items === 'string' && datos.items.trim()) {
      try {
        itemsList = JSON.parse(datos.items);
      } catch (e) {
        itemsList = [];
      }
    }

    var discountCalc = +(puntosUsados * 0.005).toFixed(2);
    var hasDiscount = datos.discountSoles !== undefined && datos.discountSoles !== null && isFinite(Number(datos.discountSoles));
    var hasShipping = datos.shippingCost !== undefined && datos.shippingCost !== null && isFinite(Number(datos.shippingCost));

    var detalleMeta = {
      items: itemsList,
      subtotal: isFinite(subtotal) ? +subtotal.toFixed(2) : montoFinal,
      discountSoles: hasDiscount ? +(Number(datos.discountSoles)).toFixed(2) : discountCalc,
      shippingCost: hasShipping ? +(Number(datos.shippingCost)).toFixed(2) : (esEnvio ? 3.0 : 0),
      pickupPoint: String(datos.puntoRecojoCampus || direccionEnvio).trim()
    };

    shP.appendRow([
      idPedido,
      ahora,
      correo,
      nombre,
      productosResumen,
      puntosUsados,
      montoFinal,
      metodoPago,
      metodoEntrega,
      direccionEnvio,
      estadoPedido,
      JSON.stringify(detalleMeta)
    ]);

    var receipt = {
      orderId: idPedido,
      buyer: nombre,
      email: correo,
      items: itemsList,
      subtotal: detalleMeta.subtotal,
      pointsUsed: puntosUsados,
      discountSoles: detalleMeta.discountSoles,
      shippingCost: detalleMeta.shippingCost,
      finalPaid: montoFinal,
      deliveryMode: metodoEntrega,
      deliveryDetail: direccionEnvio,
      method: metodoPago,
      pickupPoint: detalleMeta.pickupPoint,
      date: formatFechaLegible(ahora),
      status: estadoPedido
    };

    var res = {
      ok: true,
      idPedido: idPedido,
      receipt: receipt
    };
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

function actualizarEstadoPedidoInterno(idPedido, nuevoEstado) {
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
        return {
          ok: true,
          mensaje: 'Pedido ' + cleanId + ' actualizado a "' + cleanEstado + '".'
        };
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
  var filterEmail = String(correo || '').trim().toLowerCase();

  for (var j = 1; j < eData.length; j++) {
    var hojas = Number(eData[j][5]) || 0;
    totalHojasGlobal += hojas;
    var rowCorreo = String(eData[j][2] || '').trim().toLowerCase();
    if (!filterEmail || rowCorreo === filterEmail) {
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
  var filterEmail = String(correo || '').trim().toLowerCase();

  for (var k = 1; k < pData.length; k++) {
    var rowCorreo = String(pData[k][2] || '').trim().toLowerCase();
    if (!filterEmail || rowCorreo === filterEmail) {
      var meta = {};
      if (pData[k].length > 11 && pData[k][11]) {
        try {
          meta = JSON.parse(String(pData[k][11])) || {};
        } catch (e) {
          meta = {};
        }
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
        status: String(pData[k][10] || 'Confirmado')
      });
    }
  }

  return lista;
}

function obtenerEntregas(correo) {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var sheets = asegurarEsquemaV2(ss);
  var eData = sheets.shEntregas.getDataRange().getValues();
  var mapped = mapearEntregas(eData, correo);
  return {
    ok: true,
    misEntregas: mapped.lista.slice(0, 30)
  };
}

function obtenerPedidos(correo) {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var sheets = asegurarEsquemaV2(ss);
  var pData = sheets.shPedidos.getDataRange().getValues();
  var pedidos = mapearPedidos(pData, correo);
  return {
    ok: true,
    misPedidos: pedidos.slice(0, 30)
  };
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

  return {
    ok: true,
    usuario: usuario,
    misEntregas: cleanCorreo ? entregasMapped.lista.slice(0, 20) : [],
    misPedidos: cleanCorreo ? misPedidos.slice(0, 20) : [],
    metricasGlobales: {
      totalKg: +totalKilosGlobal.toFixed(1),
      totalHojas: entregasMapped.totalHojasGlobal,
      totalAgua: Math.round(totalAguaGlobal),
      arboles: Math.max(4, Math.round(totalKilosGlobal / 38)),
      activeUsers: Math.max(0, uData.length - 1)
    }
  };
}
