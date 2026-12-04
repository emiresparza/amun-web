/**
 * AMÜN ARQUITECTURA — Servicio reutilizable de formularios (Web3Forms + hCaptcha)
 *
 * Responsabilidades:
 * - Gestión centralizada de envío asíncrono mediante Fetch API (JSON, POST).
 * - Integración oficial de hCaptcha vía Web3Forms (sin duplicación de scripts,
 *   con gestión de carga, expiración, error, reinicio y modo compacto responsive).
 * - Validación accesible en español conservando todos los campos existentes.
 * - Estados coherentes de interacción: default, validación, loading, success,
 *   error y estado de incertidumbre ante cortes de red / timeout.
 * - Privacidad: cero logs en consola de datos personales, tokens o payloads;
 *   cero almacenamiento en localStorage/sessionStorage.
 */
(function (global, doc) {
  'use strict';

  var EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
  var HCAPTCHA_CALLBACK_NAME = '__amunHCaptchaOnLoad';

  var hcaptchaState = {
    scriptRequested: false,
    loaded: false,
    failed: false,
    loadTimerId: null,
    instances: []
  };

  function getConfig() {
    return global.AMUN_WEB3FORMS_CONFIG || null;
  }

  function cleanWhitespace(text) {
    return String(text || '').replace(/\s+/g, ' ').trim();
  }

  function escapeSelectorValue(value) {
    if (global.CSS && typeof global.CSS.escape === 'function') {
      return global.CSS.escape(value);
    }
    return String(value).replace(/["\\]/g, '\\$&');
  }

  /* ── Capa de transporte del proveedor (desacoplada para futura sustitución) ── */

  function submitToWeb3Forms(payload, config) {
    var timeoutMs = (config && config.timeoutMs) || 15000;
    var controller = typeof AbortController === 'function' ? new AbortController() : null;
    var timerId = null;

    if (controller) {
      timerId = global.setTimeout(function () {
        controller.abort();
      }, timeoutMs);
    }

    var fetchOptions = {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json'
      },
      body: JSON.stringify(payload)
    };

    if (controller) {
      fetchOptions.signal = controller.signal;
    }

    return global
      .fetch(config.endpoint, fetchOptions)
      .then(function (response) {
        if (timerId) global.clearTimeout(timerId);

        return response
          .text()
          .then(function (rawText) {
            var parsed = null;
            try {
              parsed = rawText ? JSON.parse(rawText) : null;
            } catch (_parseErr) {
              parsed = null;
            }

            if (response.ok && parsed && parsed.success === true) {
              return {
                ok: true,
                status: response.status,
                data: parsed
              };
            }

            var apiMessage = parsed && typeof parsed.message === 'string' ? parsed.message : '';
            var isRateLimited = response.status === 429;
            var isCaptchaFailure =
              response.status === 400 && /captcha/i.test(apiMessage);

            return {
              ok: false,
              uncertain: false,
              status: response.status,
              isRateLimited: isRateLimited,
              isCaptchaFailure: isCaptchaFailure,
              invalidResponse: response.ok && (!parsed || typeof parsed.success !== 'boolean')
            };
          });
      })
      .catch(function (err) {
        if (timerId) global.clearTimeout(timerId);
        var isTimeout = Boolean(err && err.name === 'AbortError');
        return {
          ok: false,
          uncertain: true,
          isTimeout: isTimeout,
          isNetworkError: !isTimeout
        };
      });
  }

  /* ── Gestor singleton de hCaptcha (script oficial de Web3Forms) ── */

  function shouldUseCompactCaptcha(containerEl, captchaCfg) {
    var viewportWidth = global.innerWidth || doc.documentElement.clientWidth || 1024;
    if (viewportWidth <= captchaCfg.compactMaxViewportPx) {
      return true;
    }
    var parentEl = containerEl.parentElement;
    if (parentEl && parentEl.clientWidth > 0 && parentEl.clientWidth < captchaCfg.compactMaxContainerPx) {
      return true;
    }
    return false;
  }

  function renderCaptchaInstance(instance) {
    if (!global.hcaptcha || typeof global.hcaptcha.render !== 'function') return;
    if (instance.widgetId !== null) return;

    var config = getConfig();
    var captchaCfg = config.hcaptcha;
    var el = instance.container;

    // Limpiar posibles restos antes de renderizar explícitamente
    el.innerHTML = '';

    var size = shouldUseCompactCaptcha(el, captchaCfg) ? 'compact' : 'normal';
    instance.size = size;

    try {
      instance.widgetId = global.hcaptcha.render(el, {
        sitekey: captchaCfg.siteKey,
        theme: captchaCfg.theme,
        size: size,
        callback: function (token) {
          instance.token = token || '';
          instance.setStatus('', '');
        },
        'expired-callback': function () {
          instance.token = '';
          instance.setStatus('error', config.messages.captchaExpired);
        },
        'error-callback': function () {
          instance.token = '';
          instance.setStatus('error', config.messages.captchaError, true);
        }
      });
      instance.setLoadState('ready');
    } catch (_err) {
      instance.widgetId = null;
      instance.token = '';
      instance.setLoadState('failed');
      instance.setStatus('error', config.messages.captchaLoadFailed, true);
    }
  }

  function notifyCaptchaLoadFailed() {
    var config = getConfig();
    hcaptchaState.failed = true;
    if (hcaptchaState.loadTimerId) {
      global.clearTimeout(hcaptchaState.loadTimerId);
      hcaptchaState.loadTimerId = null;
    }
    hcaptchaState.instances.forEach(function (instance) {
      if (instance.widgetId === null) {
        instance.setLoadState('failed');
        instance.setStatus('error', config.messages.captchaLoadFailed, true);
      }
    });
  }

  function ensureHCaptchaLoaded(forceReload) {
    var config = getConfig();
    if (!config || !config.hcaptcha) return;
    var captchaCfg = config.hcaptcha;

    if (global.hcaptcha && typeof global.hcaptcha.render === 'function') {
      hcaptchaState.loaded = true;
      hcaptchaState.failed = false;
      hcaptchaState.instances.forEach(renderCaptchaInstance);
      return;
    }

    global[HCAPTCHA_CALLBACK_NAME] = function () {
      hcaptchaState.loaded = true;
      hcaptchaState.failed = false;
      if (hcaptchaState.loadTimerId) {
        global.clearTimeout(hcaptchaState.loadTimerId);
        hcaptchaState.loadTimerId = null;
      }
      hcaptchaState.instances.forEach(renderCaptchaInstance);
    };

    // Asegurar atributos oficiales de Web3Forms antes de cargar el script
    hcaptchaState.instances.forEach(function (instance) {
      var el = instance.container;
      el.setAttribute('data-captcha', 'true');
      el.setAttribute('data-sitekey', captchaCfg.siteKey);
      el.setAttribute('data-theme', captchaCfg.theme);
      el.setAttribute('data-lang', captchaCfg.lang);
      el.setAttribute('data-render', 'explicit');
      el.setAttribute('data-onload', HCAPTCHA_CALLBACK_NAME);
      if (instance.widgetId === null) {
        instance.setLoadState('loading');
      }
    });

    if (forceReload) {
      var oldWeb3Script = doc.querySelector('script[data-amun-web3forms-script="true"]');
      if (oldWeb3Script && oldWeb3Script.parentNode) {
        oldWeb3Script.parentNode.removeChild(oldWeb3Script);
      }
      var oldHcaptchaScript = doc.querySelector('script[src*="hcaptcha.com"]');
      if (oldHcaptchaScript && oldHcaptchaScript.parentNode) {
        oldHcaptchaScript.parentNode.removeChild(oldHcaptchaScript);
      }
      hcaptchaState.scriptRequested = false;
      hcaptchaState.failed = false;
    }

    if (hcaptchaState.scriptRequested) {
      return;
    }

    var existingWeb3Script = doc.querySelector('script[src*="web3forms.com/client/script.js"]');
    if (existingWeb3Script) {
      hcaptchaState.scriptRequested = true;
    } else {
      hcaptchaState.scriptRequested = true;
      var script = doc.createElement('script');
      script.src = captchaCfg.clientScriptUrl;
      script.async = true;
      script.defer = true;
      script.setAttribute('data-amun-web3forms-script', 'true');
      script.onload = function () {
        var hcScript = doc.querySelector('script[src*="hcaptcha.com"]');
        if (hcScript && !hcScript.getAttribute('data-amun-err-bound')) {
          hcScript.setAttribute('data-amun-err-bound', 'true');
          hcScript.addEventListener('error', function () {
            notifyCaptchaLoadFailed();
          });
        }
      };
      script.onerror = function () {
        hcaptchaState.scriptRequested = false;
        notifyCaptchaLoadFailed();
      };
      doc.body.appendChild(script);
    }

    if (hcaptchaState.loadTimerId) {
      global.clearTimeout(hcaptchaState.loadTimerId);
    }
    hcaptchaState.loadTimerId = global.setTimeout(function () {
      if (!hcaptchaState.loaded && (!global.hcaptcha || typeof global.hcaptcha.render !== 'function')) {
        notifyCaptchaLoadFailed();
      }
    }, captchaCfg.loadTimeoutMs);
  }

  /* ── Validación accesible en español ── */

  function getFieldContainer(form, control) {
    if (!control) return null;
    if (control.type === 'checkbox' && control.closest('.f-check')) {
      return control.closest('.f-check');
    }
    if (control.type === 'radio') {
      return control.closest('fieldset') || control.closest('.f-group') || control.parentElement;
    }
    var group = control.closest('.f-group');
    if (group && group.querySelectorAll('input:not([type="radio"]):not([type="checkbox"]), select, textarea').length > 1) {
      return control.parentElement;
    }
    return group || control.parentElement;
  }

  function clearFieldError(form, control) {
    if (!control) return;
    var container = getFieldContainer(form, control);
    var controls =
      control.type === 'radio'
        ? Array.prototype.slice.call(form.querySelectorAll('input[type="radio"][name="' + escapeSelectorValue(control.name) + '"]'))
        : [control];

    controls.forEach(function (el) {
      el.removeAttribute('aria-invalid');
      el.classList.remove('amun-is-invalid');
      var errId = el.getAttribute('data-amun-error-id');
      if (errId) {
        var described = (el.getAttribute('aria-describedby') || '')
          .split(/\s+/)
          .filter(function (id) {
            return id && id !== errId;
          });
        if (described.length) {
          el.setAttribute('aria-describedby', described.join(' '));
        } else {
          el.removeAttribute('aria-describedby');
        }
        el.removeAttribute('data-amun-error-id');
      }
    });

    if (container) {
      container.classList.remove('amun-group-invalid');
      var existing = container.querySelector('.amun-field-error');
      if (existing && existing.parentNode) {
        existing.parentNode.removeChild(existing);
      }
    }
  }

  function showFieldError(form, control, message) {
    if (!control) return;
    clearFieldError(form, control);

    var container = getFieldContainer(form, control);
    if (!container) return;

    var baseId = control.id || control.name || 'campo';
    var errorId = 'err-' + baseId.replace(/[^a-zA-Z0-9_-]/g, '-');

    var errorEl = doc.createElement('p');
    errorEl.className = 'amun-field-error';
    errorEl.id = errorId;
    errorEl.setAttribute('role', 'alert');
    errorEl.textContent = message;

    container.classList.add('amun-group-invalid');

    if (container.classList.contains('f-check') && container.parentNode) {
      // Insertar debajo del label checkbox para no romper su layout flex
      var existingAfter = container.nextElementSibling;
      if (existingAfter && existingAfter.classList.contains('amun-field-error--check')) {
        existingAfter.parentNode.removeChild(existingAfter);
      }
      errorEl.classList.add('amun-field-error--check');
      container.parentNode.insertBefore(errorEl, container.nextSibling);
    } else {
      container.appendChild(errorEl);
    }

    var controls =
      control.type === 'radio'
        ? Array.prototype.slice.call(form.querySelectorAll('input[type="radio"][name="' + escapeSelectorValue(control.name) + '"]'))
        : [control];

    controls.forEach(function (el) {
      el.setAttribute('aria-invalid', 'true');
      el.classList.add('amun-is-invalid');
      el.setAttribute('data-amun-error-id', errorId);
      var currentDescribed = (el.getAttribute('aria-describedby') || '').trim();
      var nextDescribed = currentDescribed ? currentDescribed + ' ' + errorId : errorId;
      el.setAttribute('aria-describedby', nextDescribed);
    });
  }

  function clearAllFieldErrors(form) {
    var invalidControls = form.querySelectorAll('[aria-invalid="true"], .amun-is-invalid');
    Array.prototype.forEach.call(invalidControls, function (el) {
      clearFieldError(form, el);
    });
    var danglingErrors = form.querySelectorAll('.amun-field-error');
    Array.prototype.forEach.call(danglingErrors, function (el) {
      if (el.parentNode) el.parentNode.removeChild(el);
    });
    var invalidGroups = form.querySelectorAll('.amun-group-invalid');
    Array.prototype.forEach.call(invalidGroups, function (el) {
      el.classList.remove('amun-group-invalid');
    });
  }

  function validateSingleControl(form, control) {
    if (!control || control.disabled || control.name === 'botcheck' || control.name === 'h-captcha-response') {
      return null;
    }

    var type = (control.type || '').toLowerCase();
    var tag = control.tagName.toLowerCase();

    if (type === 'hidden' || type === 'submit' || type === 'button' || type === 'reset') {
      return null;
    }

    if (type === 'checkbox') {
      if (control.required && !control.checked) {
        return 'Debes aceptar esta casilla para continuar.';
      }
      return null;
    }

    if (type === 'radio') {
      if (!control.name) return null;
      var group = form.querySelectorAll('input[type="radio"][name="' + escapeSelectorValue(control.name) + '"]');
      var isRequired = Array.prototype.some.call(group, function (r) {
        return r.required;
      });
      if (isRequired) {
        var anyChecked = Array.prototype.some.call(group, function (r) {
          return r.checked;
        });
        if (!anyChecked) {
          return 'Por favor, selecciona una opción.';
        }
      }
      return null;
    }

    var rawValue = typeof control.value === 'string' ? control.value.trim() : '';

    if (control.required && !rawValue) {
      if (tag === 'select') {
        return 'Por favor, selecciona una opción.';
      }
      return 'Este campo es obligatorio.';
    }

    if (!rawValue) {
      return null;
    }

    if (type === 'email' && !EMAIL_REGEX.test(rawValue)) {
      return 'Ingresa un correo electrónico válido (ej. nombre@correo.cl).';
    }

    if (type === 'tel') {
      var digits = rawValue.replace(/\D/g, '');
      if (digits.length < 8) {
        return 'Ingresa un número de WhatsApp o teléfono válido.';
      }
    }

    if (type === 'number') {
      var numericValue = Number(rawValue);
      if (Number.isNaN(numericValue)) {
        return 'Ingresa un valor numérico válido.';
      }
      if (control.min !== '' && numericValue < Number(control.min)) {
        return 'El valor no puede ser menor a ' + control.min + '.';
      }
    }

    return null;
  }

  function validateFormFields(form) {
    clearAllFieldErrors(form);
    var checkedRadioGroups = {};
    var firstInvalid = null;

    Array.prototype.forEach.call(form.elements, function (control) {
      if (!control || !control.tagName) return;
      if (control.type === 'radio') {
        if (checkedRadioGroups[control.name]) return;
        checkedRadioGroups[control.name] = true;
      }

      var errorMessage = validateSingleControl(form, control);
      if (errorMessage) {
        showFieldError(form, control, errorMessage);
        if (!firstInvalid) {
          firstInvalid = control;
        }
      }
    });

    if (firstInvalid) {
      // Si el campo está dentro de un <details> cerrado, abrirlo
      var parentDetails = firstInvalid.closest('details');
      if (parentDetails && !parentDetails.open) {
        parentDetails.open = true;
      }
      firstInvalid.focus({ preventScroll: false });
      return false;
    }

    return true;
  }

  /* ── Extracción ordenada de campos y construcción del payload ── */

  function readFieldValue(form, fieldSpec) {
    if (fieldSpec.isConsent) {
      var cb =
        form.querySelector('input[type="checkbox"][name="' + escapeSelectorValue(fieldSpec.name) + '"]') ||
        doc.getElementById(fieldSpec.name);
      return cb && cb.checked ? 'Aceptado' : '';
    }

    if (fieldSpec.isRadio) {
      var checked = form.querySelector(
        'input[type="radio"][name="' + escapeSelectorValue(fieldSpec.name) + '"]:checked'
      );
      if (!checked) return '';
      if (fieldSpec.resolvePreferenceText) {
        var titleEl = checked.closest('label') && checked.closest('label').querySelector('.pref-option__t');
        return titleEl ? cleanWhitespace(titleEl.textContent) : cleanWhitespace(checked.value);
      }
      if (fieldSpec.resolveLabelText && checked.closest('label')) {
        return cleanWhitespace(checked.closest('label').textContent);
      }
      return cleanWhitespace(checked.value);
    }

    var el = form.elements[fieldSpec.name];
    if (!el) return '';

    if (el.tagName && el.tagName.toLowerCase() === 'select') {
      var raw = cleanWhitespace(el.value);
      if (!raw) return '';
      if (fieldSpec.resolveOptionText && el.selectedOptions && el.selectedOptions[0]) {
        return cleanWhitespace(el.selectedOptions[0].textContent);
      }
      return raw;
    }

    return cleanWhitespace(el.value);
  }

  function buildWeb3FormsPayload(form, formConfig, config, captchaToken) {
    var honeypot = form.querySelector('input[name="botcheck"]');
    var visitorEmail = '';

    var payload = {
      access_key: config.accessKey,
      subject: formConfig.subject,
      from_name: config.fromName,
      botcheck: Boolean(honeypot && honeypot.checked),
      'h-captcha-response': captchaToken,
      'Formulario de origen': formConfig.origin
    };

    formConfig.fields.forEach(function (fieldSpec) {
      var value = readFieldValue(form, fieldSpec);
      if (!value) return;

      if (fieldSpec.isEmail) {
        visitorEmail = value;
        payload.email = value;
        payload.replyto = value;
      } else {
        payload[fieldSpec.label] = value;
      }
    });

    // Garantizar email y replyto incluso si la configuración cambia
    if (!payload.email && visitorEmail) {
      payload.email = visitorEmail;
      payload.replyto = visitorEmail;
    }

    return payload;
  }

  function buildWhatsAppSummary(form, formConfig) {
    var lines = [];
    formConfig.fields.forEach(function (fieldSpec) {
      if (fieldSpec.isConsent) return;
      var value = readFieldValue(form, fieldSpec);
      if (value) {
        lines.push(fieldSpec.label + ': ' + value);
      }
    });
    return (formConfig.whatsappIntro || 'Hola, quiero hacer una consulta.') + '\n\n' + lines.join('\n');
  }

  /* ── Renderizado de estados UI coherentes con AMÜN ── */

  function createFeedbackMarkup(type, title, body, options) {
    var opts = options || {};
    var config = getConfig();
    var wrapper = doc.createElement('div');
    wrapper.className = 'amun-form-feedback amun-form-feedback--' + type;
    wrapper.setAttribute('role', type === 'success' ? 'status' : 'alert');
    wrapper.setAttribute('tabindex', '-1');

    var iconSvg = '';
    if (type === 'success') {
      iconSvg =
        '<svg class="amun-form-feedback__icon" viewBox="0 0 24 24" aria-hidden="true">' +
        '<circle cx="12" cy="12" r="10" fill="none" stroke="currentColor" stroke-width="2"/>' +
        '<polyline points="8 12.5 10.8 15.3 16.5 9.5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>' +
        '</svg>';
    } else {
      iconSvg =
        '<svg class="amun-form-feedback__icon" viewBox="0 0 24 24" aria-hidden="true">' +
        '<circle cx="12" cy="12" r="10" fill="none" stroke="currentColor" stroke-width="2"/>' +
        '<line x1="12" y1="8" x2="12" y2="12.5" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>' +
        '<circle cx="12" cy="16" r="1" fill="currentColor"/>' +
        '</svg>';
    }

    var contentHtml =
      '<div class="amun-form-feedback__head">' +
      iconSvg +
      '<strong class="amun-form-feedback__title"></strong>' +
      '</div>' +
      '<p class="amun-form-feedback__body"></p>';

    wrapper.innerHTML = contentHtml;
    wrapper.querySelector('.amun-form-feedback__title').textContent = title;
    wrapper.querySelector('.amun-form-feedback__body').textContent = body;

    if (opts.hint) {
      var hintP = doc.createElement('p');
      hintP.className = 'amun-form-feedback__hint';
      hintP.textContent = opts.hint;
      wrapper.appendChild(hintP);
    }

    if (opts.showWhatsApp && config && config.whatsappUrl) {
      var actionsDiv = doc.createElement('div');
      actionsDiv.className = 'amun-form-feedback__actions';

      var waLink = doc.createElement('a');
      waLink.className = 'amun-form-feedback__wa';
      waLink.href = config.whatsappUrl;
      waLink.target = '_blank';
      waLink.rel = 'noopener noreferrer';
      waLink.innerHTML =
        '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><use href="#wa"/></svg>' +
        '<span></span>';
      waLink.querySelector('span').textContent = config.messages.whatsappCtaLabel;

      actionsDiv.appendChild(waLink);
      wrapper.appendChild(actionsDiv);
    }

    return wrapper;
  }

  /* ── Inicialización por formulario ── */

  function bindForm(form) {
    var config = getConfig();
    if (!config) return;

    var formKey = form.getAttribute('data-amun-form');
    var formConfig = config.forms && config.forms[formKey];
    if (!formConfig) return;

    if (form.getAttribute('data-amun-bound') === 'true') return;
    form.setAttribute('data-amun-bound', 'true');

    var submitBtn = form.querySelector('button[type="submit"][data-amun-submit="true"]') ||
      form.querySelector('button[type="submit"]');
    var whatsappBtn = form.querySelector('[data-amun-whatsapp-submit="true"]');
    var feedbackSlot = form.querySelector('[data-amun-feedback]');
    var captchaGroup = form.querySelector('[data-amun-captcha-group]');
    var captchaContainer = form.querySelector('[data-captcha="true"]');
    var captchaStatusEl = form.querySelector('[data-amun-captcha-status]');

    if (!submitBtn || !captchaContainer) return;

    var originalSubmitHtml = submitBtn.innerHTML;
    var isSubmitting = false;

    // Instancia aislada de hCaptcha para este formulario
    var captchaInstance = {
      form: form,
      container: captchaContainer,
      group: captchaGroup,
      statusEl: captchaStatusEl,
      widgetId: null,
      token: '',
      size: 'normal',
      getToken: function () {
        if (this.widgetId !== null && global.hcaptcha && typeof global.hcaptcha.getResponse === 'function') {
          try {
            var liveToken = global.hcaptcha.getResponse(this.widgetId);
            if (liveToken) {
              this.token = liveToken;
              return liveToken;
            }
          } catch (_err) {
            // Fallback al token capturado en callback
          }
        }
        var textarea = this.container.querySelector('textarea[name="h-captcha-response"]');
        if (textarea && textarea.value) {
          return textarea.value;
        }
        return this.token || '';
      },
      reset: function () {
        this.token = '';
        if (this.widgetId !== null && global.hcaptcha && typeof global.hcaptcha.reset === 'function') {
          try {
            global.hcaptcha.reset(this.widgetId);
          } catch (_err) {
            // Ignorar si el widget aún no está listo
          }
        }
      },
      setLoadState: function (state) {
        if (!this.group) return;
        this.group.setAttribute('data-captcha-state', state);
      },
      setStatus: function (kind, text, allowReload) {
        if (!this.statusEl) return;
        this.statusEl.innerHTML = '';
        if (this.group) {
          this.group.classList.toggle('amun-captcha-group--error', kind === 'error');
        }
        if (!text) return;

        var msg = doc.createElement('span');
        msg.textContent = text;
        this.statusEl.appendChild(msg);

        if (allowReload) {
          var retryBtn = doc.createElement('button');
          retryBtn.type = 'button';
          retryBtn.className = 'amun-captcha-retry';
          retryBtn.textContent = 'Reintentar carga';
          retryBtn.addEventListener('click', function () {
            captchaInstance.setStatus('', '');
            captchaInstance.widgetId = null;
            captchaInstance.token = '';
            ensureHCaptchaLoaded(true);
          });
          this.statusEl.appendChild(retryBtn);
        }
      }
    };

    hcaptchaState.instances.push(captchaInstance);

    function setFeedback(type, title, body, options) {
      if (!feedbackSlot) return;
      feedbackSlot.innerHTML = '';
      if (!type) return;

      var node = createFeedbackMarkup(type, title, body, options);
      feedbackSlot.appendChild(node);

      var prefersReduced =
        global.matchMedia && global.matchMedia('(prefers-reduced-motion: reduce)').matches;
      node.scrollIntoView({ behavior: prefersReduced ? 'auto' : 'smooth', block: 'nearest' });
      node.focus({ preventScroll: true });
    }

    function setLoadingState(loading) {
      isSubmitting = loading;
      submitBtn.disabled = loading;
      submitBtn.classList.toggle('is-loading', loading);
      submitBtn.setAttribute('aria-busy', String(loading));
      form.setAttribute('aria-busy', String(loading));

      if (loading) {
        submitBtn.innerHTML =
          '<span class="amun-btn-spinner" aria-hidden="true"></span>' +
          '<span>' + config.messages.loading + '</span>';
      } else {
        submitBtn.innerHTML = originalSubmitHtml;
      }
    }

    // Limpieza inmediata de errores al corregir campos
    form.addEventListener('input', function (event) {
      var target = event.target;
      if (target && target.getAttribute && target.getAttribute('aria-invalid') === 'true') {
        if (!validateSingleControl(form, target)) {
          clearFieldError(form, target);
        }
      }
    });

    form.addEventListener('change', function (event) {
      var target = event.target;
      if (target && target.getAttribute && target.getAttribute('aria-invalid') === 'true') {
        if (!validateSingleControl(form, target)) {
          clearFieldError(form, target);
        }
      }
    });

    // Acción secundaria opcional: abrir WhatsApp con resumen (ej. Asesoría Online)
    if (whatsappBtn) {
      whatsappBtn.addEventListener('click', function () {
        if (isSubmitting) return;
        if (!validateFormFields(form)) return;
        var summary = buildWhatsAppSummary(form, formConfig);
        var url = 'https://wa.me/' + config.whatsappNumber + '?text=' + encodeURIComponent(summary);
        global.open(url, '_blank', 'noopener,noreferrer');
      });
    }

    // Envío principal hacia Web3Forms
    form.addEventListener('submit', function (event) {
      event.preventDefault();
      if (isSubmitting) return;

      setFeedback('', '', '');

      var fieldsValid = validateFormFields(form);
      if (!fieldsValid) return;

      var captchaToken = captchaInstance.getToken();
      if (!captchaToken) {
        var missingMsg =
          hcaptchaState.failed || captchaInstance.widgetId === null
            ? config.messages.captchaLoadFailed
            : config.messages.captchaRequired;
        captchaInstance.setStatus('error', missingMsg, hcaptchaState.failed || captchaInstance.widgetId === null);
        if (captchaGroup) {
          captchaGroup.setAttribute('tabindex', '-1');
          captchaGroup.focus({ preventScroll: false });
        }
        return;
      }

      captchaInstance.setStatus('', '');
      setLoadingState(true);

      var payload = buildWeb3FormsPayload(form, formConfig, config, captchaToken);

      submitToWeb3Forms(payload, config)
        .then(function (result) {
          setLoadingState(false);

          if (result.ok) {
            form.reset();
            clearAllFieldErrors(form);
            captchaInstance.reset();
            setFeedback('success', config.messages.successTitle, config.messages.successBody);
            return;
          }

          // Ante cualquier fallo posterior al intento de envío, conservar datos y reiniciar captcha
          captchaInstance.reset();

          if (result.uncertain) {
            setFeedback('uncertain', config.messages.uncertainTitle, config.messages.uncertainBody, {
              showWhatsApp: true
            });
            return;
          }

          var hint = '';
          if (result.isRateLimited) {
            hint = config.messages.rateLimitHint;
          } else if (result.isCaptchaFailure) {
            hint = config.messages.captchaExpired;
          }

          setFeedback('error', config.messages.errorTitle, config.messages.errorBody, {
            showWhatsApp: true,
            hint: hint
          });
        })
        .catch(function () {
          setLoadingState(false);
          captchaInstance.reset();
          setFeedback('uncertain', config.messages.uncertainTitle, config.messages.uncertainBody, {
            showWhatsApp: true
          });
        });
    });
  }

  function initAllForms() {
    var forms = doc.querySelectorAll('form[data-amun-form]');
    if (!forms.length) return;

    Array.prototype.forEach.call(forms, bindForm);
    ensureHCaptchaLoaded(false);
  }

  // Compatibilidad con navegación atrás/adelante (bfcache)
  global.addEventListener('pageshow', function (event) {
    if (event.persisted) {
      hcaptchaState.instances.forEach(function (instance) {
        instance.reset();
      });
      ensureHCaptchaLoaded(false);
    }
  });

  if (doc.readyState === 'loading') {
    doc.addEventListener('DOMContentLoaded', initAllForms);
  } else {
    initAllForms();
  }

  global.AmunForms = {
    init: initAllForms,
    getConfig: getConfig,
    submitToWeb3Forms: submitToWeb3Forms,
    buildPayload: buildWeb3FormsPayload
  };
})(window, document);
