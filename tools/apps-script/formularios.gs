/**
 * AMUN Arquitectura — receptor de los formularios del sitio (contacto y asesoría).
 *
 * Vive en la cuenta contacto@amunarquitectura.cl (script.google.com) y se publica como
 * Aplicación web: «Ejecutar como: Yo» y «Quién tiene acceso: Cualquier usuario».
 * Solo acepta pedidos que traen la clave FORM_SECRET (Propiedades del script); esos pedidos
 * los envía la función de Cloudflare del sitio después de verificar Turnstile.
 *
 * Usa MailApp (permiso mínimo: «enviar correo en tu nombre»; no lee el buzón).
 */

var DESTINO = 'contacto@amunarquitectura.cl';
var REMITENTE = 'AMUN Arquitectura';

var FORMULARIOS = {
  contacto: {
    asunto: 'Nueva consulta desde amunarquitectura.cl',
    asuntoCliente: 'Recibimos tu consulta — AMUN Arquitectura',
    respuesta: 'Hola, recibimos tu consulta en AMUN Arquitectura. La revisaremos y te responderemos dentro de 24 a 48 horas hábiles por el medio que elegiste. Si es urgente, escríbenos por WhatsApp al +56 9 8282 7603. A continuación va una copia de lo que nos enviaste.'
  },
  asesoria: {
    asunto: 'Nueva solicitud de asesoría online',
    asuntoCliente: 'Recibimos tu solicitud de asesoría — AMUN Arquitectura',
    respuesta: 'Hola, recibimos tu solicitud de asesoría online en AMUN Arquitectura. Revisaremos tu caso y te contactaremos para coordinar la asesoría. Recuerda enviar tus documentos a contacto@amunarquitectura.cl. A continuación va una copia de lo que nos enviaste.'
  }
};

function doPost(e) {
  try {
    var clave = PropertiesService.getScriptProperties().getProperty('FORM_SECRET');
    var data = JSON.parse((e && e.postData && e.postData.contents) || '{}');
    if (!clave || data.secret !== clave) return responder({ ok: false, error: 'no autorizado' });

    var form = FORMULARIOS[data.form];
    if (!form) return responder({ ok: false, error: 'formulario desconocido' });

    // fields = [[etiqueta, valor], ...] en el orden del formulario
    var campos = (data.fields || []).filter(function (f) {
      return f && f.length === 2 && String(f[1]).trim() !== '';
    }).slice(0, 60).map(function (f) {
      return [String(f[0]).slice(0, 80), String(f[1]).slice(0, 5000)];
    });
    var correoCliente = esCorreo(data.replyTo) ? data.replyTo : '';

    var tabla = tablaHtml(campos);
    var texto = campos.map(function (f) { return f[0] + ': ' + f[1]; }).join('\n');

    // 1) Aviso a contacto@ — «Responder» va directo al cliente
    var aviso = { to: DESTINO, subject: form.asunto, name: REMITENTE, htmlBody: tabla, body: texto };
    if (correoCliente) aviso.replyTo = correoCliente;
    MailApp.sendEmail(aviso);

    // 2) Respuesta automática al cliente, desde contacto@
    if (correoCliente) {
      MailApp.sendEmail({
        to: correoCliente,
        subject: form.asuntoCliente,
        name: REMITENTE,
        replyTo: DESTINO,
        htmlBody: '<p>' + escapar(form.respuesta) + '</p>' + tabla,
        body: form.respuesta + '\n\n' + texto
      });
    }
    return responder({ ok: true });
  } catch (err) {
    console.error(err);
    return responder({ ok: false, error: 'error interno' });
  }
}

/** Ejecutar UNA vez desde el editor para conceder el permiso de envío. No envía nada. */
function autorizar() {
  Logger.log('Correos disponibles hoy: ' + MailApp.getRemainingDailyQuota());
}

function tablaHtml(campos) {
  var filas = campos.map(function (f) {
    return '<tr><th style="text-align:left;vertical-align:top;padding:6px 10px;background:#f3f4f8;border:1px solid #d9dce3">' +
      escapar(f[0]) + '</th><td style="padding:6px 10px;border:1px solid #d9dce3;white-space:pre-wrap">' +
      escapar(f[1]) + '</td></tr>';
  }).join('');
  return '<table style="border-collapse:collapse;font:14px Arial,sans-serif">' + filas + '</table>';
}

function escapar(s) {
  return String(s).replace(/[&<>"']/g, function (c) {
    return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
  });
}

function esCorreo(s) {
  return typeof s === 'string' && s.length < 200 && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(s);
}

function responder(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}
