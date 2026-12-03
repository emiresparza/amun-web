/**
 * Formulario de asesoría.
 * - «Enviar solicitud»: envío normal a FormSubmit (action del form), con adjuntos (máx. 10 MB en total).
 * - «Enviar por WhatsApp»: arma el resumen y abre WhatsApp (sin adjuntos); no envía el form.
 */
(function () {
  'use strict';
  var WA = '56982827603';
  var MAX_BYTES = 10 * 1024 * 1024;
  var form = document.getElementById('asesoriaForm');
  if (!form) return;
  var via = 'form';
  var fileErr = document.getElementById('a-files-err');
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
      } else if (el.type !== 'checkbox' && el.type !== 'submit' && el.type !== 'file' && el.type !== 'hidden') {
        val = (el.value || '').trim();
      }
      if (val) lines.push((el.name === 'email' ? 'Correo' : el.name) + ': ' + val);
    });
    return lines.join('\n');
  }

  function totalAdjuntos() {
    var total = 0;
    form.querySelectorAll('input[type="file"]').forEach(function (inp) {
      Array.prototype.forEach.call(inp.files || [], function (f) { total += f.size; });
    });
    return total;
  }

  function revisarAdjuntos() {
    var excede = totalAdjuntos() > MAX_BYTES;
    if (fileErr) fileErr.hidden = !excede;
    return !excede;
  }
  form.querySelectorAll('input[type="file"]').forEach(function (inp) {
    inp.addEventListener('change', revisarAdjuntos);
  });

  form.addEventListener('submit', function (e) {
    if (form.dataset.sending === '1') { e.preventDefault(); return; }
    if (!form.checkValidity()) { e.preventDefault(); form.reportValidity(); return; }
    var nombre = (form.elements['Nombre'].value || '').trim();

    if (via === 'whatsapp') {
      e.preventDefault();
      var body = 'Hola, quiero agendar una asesoría online.\n\n' + resumen();
      window.open('https://wa.me/' + WA + '?text=' + encodeURIComponent(body), '_blank', 'noopener');
      return;
    }

    if (!revisarAdjuntos()) {
      e.preventDefault();
      fileErr.scrollIntoView({ behavior: 'smooth', block: 'center' });
      return;
    }
    if (nombre && form.elements['_subject']) form.elements['_subject'].value = 'Solicitud de asesoría — ' + nombre;
    form.dataset.sending = '1';
  });
  // Al volver con «atrás» (p. ej. desde el reCAPTCHA de FormSubmit) el form debe poder reenviarse.
  window.addEventListener('pageshow', function () { delete form.dataset.sending; });
})();
