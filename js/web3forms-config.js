/**
 * AMÜN ARQUITECTURA — Configuración centralizada de Web3Forms y hCaptcha
 *
 * Única fuente de verdad para el procesamiento de formularios del sitio.
 * La Access Key de Web3Forms y la Site Key de hCaptcha (plan gratuito) son
 * claves públicas por diseño según la documentación oficial de Web3Forms.
 *
 * Para sustituir valores en un entorno con inyección de variables, define
 * `window.__AMUN_WEB3FORMS_CONFIG__` antes de cargar `js/web3forms.js`.
 */
(function (global) {
  'use strict';

  var baseConfig = {
    provider: 'web3forms',
    endpoint: 'https://api.web3forms.com/submit',
    accessKey: 'ef3e07fe-fbe3-4135-a6ee-f9832f8586e2',
    fromName: 'AMÜN Arquitectura | Web',
    timeoutMs: 15000,
    whatsappUrl: 'https://wa.me/56982827603',
    whatsappNumber: '56982827603',

    hcaptcha: {
      clientScriptUrl: 'https://web3forms.com/client/script.js',
      siteKey: '50b2fe65-b00b-4b9e-ad62-3ba471098be2',
      theme: 'light',
      lang: 'es',
      reCaptchaCompat: false,
      compactMaxContainerPx: 316,
      compactMaxViewportPx: 380,
      loadTimeoutMs: 12000
    },

    messages: {
      loading: 'Enviando solicitud...',
      successTitle: '¡Solicitud enviada!',
      successBody:
        'Gracias por contactarnos. Hemos recibido tu solicitud y nos pondremos en contacto contigo a la brevedad.',
      errorTitle: 'No hemos podido enviar tu solicitud.',
      errorBody:
        'Por favor, inténtalo nuevamente. Si el problema persiste, puedes contactarnos directamente a través de WhatsApp.',
      uncertainTitle: 'No pudimos confirmar el envío de tu solicitud.',
      uncertainBody:
        'Se produjo una interrupción de conexión o el tiempo de espera se agotó, por lo que no es posible confirmar si tu solicitud fue recibida. Verifica tu conexión antes de volver a intentarlo o escríbenos directamente por WhatsApp para evitar envíos duplicados.',
      rateLimitHint:
        'El servicio alcanzó temporalmente su límite de envíos. Puedes escribirnos directamente por WhatsApp.',
      captchaRequired:
        'Por favor, completa la verificación de seguridad antes de enviar tu solicitud.',
      captchaExpired:
        'La verificación de seguridad expiró. Por favor, complétala nuevamente.',
      captchaError:
        'Ocurrió un problema con la verificación de seguridad. Intenta recargarla para continuar.',
      captchaLoadFailed:
        'No pudimos cargar la verificación antispam. Revisa tu conexión o bloqueador de contenido y vuelve a intentarlo.',
      whatsappCtaLabel: 'Contactar por WhatsApp'
    },

    forms: {
      contacto: {
        id: 'contactForm',
        origin: 'Contacto',
        subject: 'AMÜN | Nueva consulta de contacto',
        emailField: 'email',
        nameField: 'nombre',
        fields: [
          { name: 'nombre', label: 'Nombre y apellido' },
          { name: 'whatsapp', label: 'WhatsApp' },
          { name: 'email', label: 'Correo electrónico', isEmail: true },
          { name: 'ciudad', label: 'Comuna o ciudad' },
          { name: 'situacion', label: 'Situación', resolveOptionText: true },
          { name: 'etapa', label: 'Etapa del proyecto', isRadio: true, resolveLabelText: true },
          { name: 'descripcion', label: 'Descripción del caso' },
          { name: 'preferencia', label: 'Preferencia de contacto', isRadio: true, resolvePreferenceText: true },
          { name: 'acepto', label: 'Autorización de uso de datos', isConsent: true }
        ]
      },
      asesoria: {
        id: 'asesoriaForm',
        origin: 'Asesoría Online',
        subject: 'AMÜN | Nueva solicitud de asesoría online',
        emailField: 'Correo',
        nameField: 'Nombre',
        whatsappIntro: 'Hola, quiero agendar una asesoría online.',
        fields: [
          { name: 'Nombre', label: 'Nombre y apellido' },
          { name: 'WhatsApp', label: 'WhatsApp' },
          { name: 'Correo', label: 'Correo electrónico', isEmail: true },
          { name: 'Comuna', label: 'Comuna de la propiedad' },
          { name: 'Dirección', label: 'Dirección de la propiedad' },
          { name: 'Rol de avalúo', label: 'Rol de avalúo fiscal' },
          { name: 'Tipo de asesoría', label: 'Tipo de asesoría', resolveOptionText: true },
          { name: 'Uso actual', label: 'Uso actual', resolveOptionText: true },
          { name: 'Superficie terreno (m²)', label: 'Superficie terreno (m²)' },
          { name: 'Superficie construida (m²)', label: 'Superficie construida (m²)' },
          { name: 'Superficie a proyectar (m²)', label: 'Superficie a proyectar (m²)' },
          { name: 'N.º de pisos', label: 'N.º de pisos', resolveOptionText: true },
          { name: 'CIP', label: 'Certificado de Informaciones Previas (CIP)', isRadio: true },
          { name: 'Visita a terreno', label: 'Visita a terreno', resolveOptionText: true },
          { name: 'Caso', label: 'Descripción del caso' },
          { name: 'Razón social', label: 'Empresa — Razón social' },
          { name: 'RUT', label: 'Empresa — RUT' },
          { name: 'Giro comercial', label: 'Empresa — Giro comercial' },
          { name: 'Dirección tributaria', label: 'Empresa — Dirección tributaria' },
          { name: 'a-acepto', label: 'Condiciones y autorización de uso de datos', isConsent: true }
        ]
      }
    }
  };

  function mergeOverrides(target, source) {
    if (!source || typeof source !== 'object') return target;
    Object.keys(source).forEach(function (key) {
      var val = source[key];
      if (val && typeof val === 'object' && !Array.isArray(val) && target[key] && typeof target[key] === 'object') {
        target[key] = mergeOverrides(Object.assign({}, target[key]), val);
      } else if (val !== undefined) {
        target[key] = val;
      }
    });
    return target;
  }

  var merged = mergeOverrides(baseConfig, global.__AMUN_WEB3FORMS_CONFIG__);
  global.AMUN_WEB3FORMS_CONFIG = merged;
})(window);
