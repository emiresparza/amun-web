/**
 * Formulario de asesoría (sin backend): arma la solicitud y la abre en el correo
 * o en WhatsApp con todos los campos rellenados. Los documentos se adjuntan en el correo.
 */
(function () {
  'use strict';
  var EMAIL = 'contacto@amunarquitectura.cl';
  var WA = '56982827603';
  var form = document.getElementById('asesoriaForm');
  if (!form) return;
  var via = 'email';
  form.querySelectorAll('button[type="submit"]').forEach(function (b) {
    b.addEventListener('click', function () { via = b.getAttribute('data-via') || 'email'; });
  });

  function resumen() {
    var lines = [], seen = {};
    Array.prototype.forEach.call(form.elements, function (el) {
      if (!el.name || seen[el.name]) return;
      var val = '';
      if (el.type === 'radio') {
        seen[el.name] = true;
        var chk = form.querySelector('input[name="' + el.name + '"]:checked');
        val = chk ? chk.value : '';
      } else if (el.type !== 'checkbox' && el.type !== 'submit') {
        val = (el.value || '').trim();
      }
      if (val) lines.push(el.name + ': ' + val);
    });
    return lines.join('\n');
  }

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    if (!form.checkValidity()) { form.reportValidity(); return; }
    var nombre = (form.elements['Nombre'].value || '').trim();
    var body = 'Hola, quiero agendar una asesoría online.\n\n' + resumen();
    if (via === 'whatsapp') {
      window.open('https://wa.me/' + WA + '?text=' + encodeURIComponent(body), '_blank', 'noopener');
    } else {
      body += '\n\n(Adjunto los documentos solicitados.)';
      window.location.href = 'mailto:' + EMAIL + '?subject=' + encodeURIComponent('Solicitud de asesoría — ' + nombre) + '&body=' + encodeURIComponent(body);
    }
  });
})();
