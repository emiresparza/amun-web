/**
 * Formulario de asesoría: «Enviar solicitud» hace el envío normal a FormSubmit (action del form);
 * «Enviar por WhatsApp» arma la solicitud y la abre en WhatsApp. Los documentos se envían por correo.
 */
(function () {
  'use strict';
  var WA = '56982827603';
  var form = document.getElementById('asesoriaForm');
  if (!form) return;
  var via = 'form';
  form.querySelectorAll('button[type="submit"]').forEach(function (b) {
    b.addEventListener('click', function () { via = b.getAttribute('data-via') || 'form'; });
  });

  function resumen() {
    var lines = [], seen = {};
    Array.prototype.forEach.call(form.elements, function (el) {
      if (!el.name || el.name.charAt(0) === '_' || seen[el.name]) return;
      var val = '';
      if (el.type === 'radio') {
        seen[el.name] = true;
        var chk = form.querySelector('input[name="' + el.name + '"]:checked');
        val = chk ? chk.value : '';
      } else if (el.type !== 'checkbox' && el.type !== 'submit') {
        val = (el.value || '').trim();
      }
      if (val) lines.push((el.name === 'email' ? 'Correo' : el.name) + ': ' + val);
    });
    return lines.join('\n');
  }

  form.addEventListener('submit', function (e) {
    if (!form.checkValidity()) { e.preventDefault(); form.reportValidity(); return; }
    if (via === 'whatsapp') {
      e.preventDefault();
      var body = 'Hola, quiero agendar una asesoría online.\n\n' + resumen();
      window.open('https://wa.me/' + WA + '?text=' + encodeURIComponent(body), '_blank', 'noopener');
    }
  });
})();
