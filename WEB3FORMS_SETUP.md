# AMÜN Web — Guía Técnica de Integración Web3Forms + hCaptcha

## 1. Descripción de la integración

El sitio web estático de **AMÜN Arquitectura** (`https://www.amunarquitectura.cl`) procesa sus formularios de forma asíncrona directamente desde el frontend mediante **Web3Forms (plan gratuito)** con protección antispam oficial **hCaptcha** (plan gratuito de Web3Forms) y campo *honeypot* (`botcheck`).

La solución opera sin backend propio, sin dependencias de paquetes externos (`npm`), sin redirecciones fuera del sitio y sin credenciales privadas en el repositorio.

---

## 2. Arquitectura implementada

El repositorio es un sitio estático puro en **HTML5, CSS3 (Design Tokens) y JavaScript Vanilla**, desplegado en Cloudflare Pages. La integración se diseñó siguiendo esa arquitectura sin añadir frameworks ni bundlers:

- **Configuración única centralizada ([js/web3forms-config.js](js/web3forms-config.js)):** contiene el endpoint oficial, la `accessKey` pública de Web3Forms, `fromName`, `timeoutMs`, enlace oficial de WhatsApp, parámetros de hCaptcha, textos de estados UX en español y el registro declarativo de cada formulario (`contacto` y `asesoria`). Permite sobrescritura opcional mediante `window.__AMUN_WEB3FORMS_CONFIG__`.
- **Servicio reutilizable de formularios ([js/web3forms.js](js/web3forms.js)):**
  - Carga *singleton* del script oficial `https://web3forms.com/client/script.js` (sin duplicación de etiquetas `<script>` y compatible con navegación `pageshow`/bfcache).
  - Renderizado explícito por instancia de hCaptcha (`data-render="explicit"`) con aislamiento de `widgetId`, cambio automático a modo `compact` en pantallas estrechas (`<= 380px` o contenedores `< 316px`), manejo de expiración, error de carga y reinicio tras envío.
  - Validación accesible en español conservando todos los campos y reglas nativas existentes (`aria-invalid`, `aria-describedby`, foco al primer campo inválido).
  - Capa de transporte desacoplada (`submitToWeb3Forms`) usando `Fetch API` (`POST`, `Content-Type: application/json`, `Accept: application/json`) con `AbortController` de 15 segundos.
  - Gestión estricta de los 5 estados UX: *Default*, *Validación*, *Loading* (bloqueo de envíos simultáneos), *Success* (solo tras HTTP 2xx + `success: true` en JSON; limpia campos tras confirmación) y *Error / Incertidumbre de red* (conserva todos los datos, ofrece acceso directo a WhatsApp y nunca reintenta automáticamente).
- **Estilos coherentes con el sistema visual ([css/forms-web3.css](css/forms-web3.css)):** reutiliza exclusivamente los Design Tokens de [css/variables.css](css/variables.css), respeta `prefers-reduced-motion` y no altera la geometría de botones ni secciones ajenas a los formularios.

---

## 3. Formularios conectados

| Formulario | Archivo / Ruta | Identificador HTML | Asunto del correo | Campo `Formulario de origen` | Reply-To |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Contacto** | `contacto.html` (`/contacto.html#formulario`) | `#contactForm` (`data-amun-form="contacto"`) | `AMÜN \| Nueva consulta de contacto` | `Contacto` | Correo ingresado por el visitante (`email` + `replyto`) |
| **Asesoría Online** | `asesoria.html` (`/asesoria.html#agendar`) | `#asesoriaForm` (`data-amun-form="asesoria"`) | `AMÜN \| Nueva solicitud de asesoría online` | `Asesoría Online` | Correo ingresado por el visitante (`email` + `replyto`) |

> **Nota sobre Asesoría Online:** El botón primario (`Enviar solicitud`) procesa el envío vía Web3Forms. El botón secundario (`Enviar por WhatsApp`, `type="button"`) se conserva como vía voluntaria independiente que compone un mensaje prellenado hacia `https://wa.me/56982827603` sin interactuar con Web3Forms ni con `mailto:`.

No existen otros formularios funcionales en `index.html`, `servicios.html` ni `nosotros.html`.

---

## 4. Archivos creados, modificados y eliminados

### Creados
- `js/web3forms-config.js` — Configuración centralizada de Web3Forms, hCaptcha, mensajes UX y esquema de campos.
- `js/web3forms.js` — Controlador reutilizable de validación, hCaptcha, transporte Fetch y estados UX.
- `css/forms-web3.css` — Estilos de estados (validación, loading, success, error, incertidumbre) y contenedor hCaptcha usando tokens de `css/variables.css`.
- `.env.example` — Referencia de variables públicas en caso de adoptar build-time injection en el futuro.
- `WEB3FORMS_SETUP.md` — Esta documentación técnica.

### Modificados
- `contacto.html` — Integración de `data-amun-form="contacto"`, honeypot `botcheck`, contenedor hCaptcha, botón `Enviar consulta`, contenedor accesible `data-amun-feedback`, hoja `css/forms-web3.css` y scripts centralizados. Se eliminó el aviso provisional «Este formulario aún no envía datos».
- `asesoria.html` — Integración de `data-amun-form="asesoria"`, honeypot `botcheck`, contenedor hCaptcha, botón primario `Enviar solicitud`, botón secundario `type="button"` para WhatsApp, contenedor `data-amun-feedback`, hoja `css/forms-web3.css` y scripts centralizados. Se eliminó la carga de `js/asesoria.js` y el flujo `mailto:`.
- `js/main.js` — Eliminación del manejador provisional obsoleto `initFormInteractions()`.
- `css/contacto.css` — Eliminación de la regla obsoleta `.contact-layout #formSuccess`.
- `.gitignore` — Excepción `!.env.example` para permitir versionar el archivo de referencia sin exponer `.env` locales.

### Eliminados
- `js/asesoria.js` — Script obsoleto que enviaba mediante `mailto:` y duplicaba lógica de validación/envío.

---

## 5. Configuración de Web3Forms

| Parámetro | Valor configurado |
| :--- | :--- |
| Proveedor | Web3Forms (Plan Free — hasta 250 envíos mensuales) |
| Nombre del formulario en Dashboard | `AMÜN \| Formularios Web` |
| Dominio | `https://www.amunarquitectura.cl` |
| Correo destinatario | `contacto@amunarquitectura.cl` |
| Endpoint oficial | `https://api.web3forms.com/submit` (`POST`, JSON) |
| Access Key (pública por diseño) | `ef3e07fe-fbe3-4135-a6ee-f9832f8586e2` |
| Remitente (`from_name`) | `AMÜN Arquitectura \| Web` |
| Redireccionamiento externo (`redirect`) | No utilizado (respuesta gestionada dentro del sitio) |
| Autorespuestas | No utilizadas (función de pago no requerida) |

### Verificaciones obligatorias en el Dashboard de Web3Forms (`https://app.web3forms.com`)
1. Abrir la configuración del formulario `AMÜN | Formularios Web`.
2. **Activar hCaptcha** en la sección de protección contra spam (*Spam Protection / Block Spam*), para que el servidor valide `h-captcha-response`.
3. **Verificar el campo Subject:** dejar sin asunto fijo forzado (o permitir asunto dinámico desde el payload) para que el Dashboard **no sobrescriba** los asuntos diferenciados (`AMÜN | Nueva consulta de contacto` y `AMÜN | Nueva solicitud de asesoría online`).
4. Confirmar que el correo destinatario configurado sea `contacto@amunarquitectura.cl`.

---

## 6. Configuración de hCaptcha

- **Integración oficial gratuita de Web3Forms:** cargada mediante `https://web3forms.com/client/script.js`, el cual inyecta `https://js.hcaptcha.com/1/api.js?recaptchacompat=off&hl=es&onload=__amunHCaptchaOnLoad&render=explicit`.
- **Site Key gratuita oficial de Web3Forms:** `50b2fe65-b00b-4b9e-ad62-3ba471098be2` (distinta de la Access Key de Web3Forms).
- **`reCaptchaCompat`:** desactivado (`recaptchacompat=off`).
- **Idioma:** español (`es`).
- **Tema:** claro (`light`).
- **Responsive:** modo `normal` en escritorio/tablet y modo `compact` automático cuando el viewport es `<= 380px` o el contenedor mide `< 316px`, evitando desbordamientos horizontales.
- **Ciclo de vida:**
  - Bloquea el envío si no existe token válido.
  - Detecta expiración (`expired-callback`) y errores (`error-callback`) mostrando mensajes accesibles en español.
  - Detecta fallos de carga del script (p. ej. bloqueadores o corte de red) ofreciendo un botón manual **Reintentar carga**.
  - Reinicia el widget (`hcaptcha.reset(widgetId)`) tras envío exitoso, tras fallo de envío y al volver mediante historial (`pageshow`).
- **Localhost:** hCaptcha de Web3Forms funciona sobre `http://localhost` o `http://127.0.0.1` sirviendo el sitio vía HTTP (evitar abrir los HTML directamente con `file://`).

---

## 7. Variables de entorno

Como el sitio es **HTML/CSS/JS estático puro sin proceso de build**, no existe lectura de variables `.env` en tiempo de ejecución dentro del navegador. La configuración pública se centraliza en `js/web3forms-config.js`.

Se incluye `.env.example` como referencia documentada por si en el futuro se incorpora un bundler o despliegue con inyección en `window.__AMUN_WEB3FORMS_CONFIG__`.

> **Seguridad:** tanto la `Access Key` de Web3Forms como la `Site Key` de hCaptcha son identificadores públicos pensados para residir en el frontend. Nunca almacenes claves privadas, contraseñas ni credenciales de Google Workspace en este repositorio.

---

## 8. Instrucciones de desarrollo local

Al ser un sitio estático, sirve la raíz del proyecto mediante un servidor HTTP local (requerido por hCaptcha y Fetch API):

```powershell
# Opción 1 (Node.js):
npx serve . -l 4173

# Opción 2 (Wrangler / Cloudflare Pages local):
npx wrangler pages dev .
```

Luego abre en tu navegador:
- `http://localhost:4173/contacto.html`
- `http://localhost:4173/asesoria.html`

---

## 9. Instrucciones de despliegue

El proyecto se despliega en **Cloudflare Pages** (proyecto `amun-arquitectura`, rama de producción `main`), según se documenta en `README.md`:

```powershell
npx wrangler pages deploy . --project-name=amun-arquitectura --branch=main --commit-dirty=true
```

No se requieren variables de entorno adicionales en Cloudflare Pages para esta versión estática. Tras desplegar en `https://www.amunarquitectura.cl`, verifica que no haya reglas de caché antiguas sirviendo versiones previas de `js/main.js`, `js/web3forms-config.js`, `js/web3forms.js` o `css/forms-web3.css` (todos incluyen parámetro `?v=...`).

---

## 10. Procedimiento para comprobar la recepción de correos

Realiza una prueba manual desde cada sección (usando datos ficticios e identificables):

1. **Formulario de Contacto (`/contacto.html`):**
   - Completa todos los campos obligatorios usando un nombre identificable, por ejemplo: `[PRUEBA] Validación Contacto`.
   - Usa un correo personal de prueba al que tengas acceso para verificar `Reply-To`.
   - Resuelve manualmente el desafío de hCaptcha y haz clic en **Enviar consulta**.
   - Confirma que el botón muestre `Enviando solicitud...`, luego aparezca el aviso **¡Solicitud enviada!** y los campos queden vacíos.
2. **Formulario de Asesoría Online (`/asesoria.html#agendar`):**
   - Completa los campos obligatorios y varios opcionales (incluyendo al menos un campo de superficies, CIP y datos de empresa) usando `[PRUEBA] Validación Asesoría`.
   - Resuelve manualmente hCaptcha y haz clic en **Enviar solicitud**.
   - Confirma el estado de éxito y limpieza de campos.
3. **Verificación en Gmail (`contacto@amunarquitectura.cl`):**
   - Confirma la llegada de ambos correos (revisar también carpeta Spam si fuese la primera vez).
   - Comprueba los asuntos exactos:
     - `AMÜN | Nueva consulta de contacto`
     - `AMÜN | Nueva solicitud de asesoría online`
   - Comprueba que el remitente muestre `AMÜN Arquitectura | Web`.
   - Comprueba el campo `Formulario de origen` (`Contacto` y `Asesoría Online`) y que todos los campos personalizados aparezcan legibles y ordenados.
   - Haz clic en **Responder** en Gmail y confirma que el destinatario automático sea el correo del visitante de prueba (`Reply-To`).

---

## 11. Limitaciones del plan gratuito

- **Cuota mensual:** hasta **250 envíos mensuales** compartidos entre ambos formularios. Si se excede la cuota, Web3Forms devuelve HTTP `429`; el sitio informa el error conservando los datos y dirige al visitante al WhatsApp oficial.
- **Archivos adjuntos:** el plan gratuito de Web3Forms **no soporta subida de archivos adjuntos** (`<input type="file">`). Ninguno de los formularios actuales posee campo de adjuntos; en `asesoria.html` se mantiene explícitamente la instrucción de enviar los documentos (CIP, escritura, planos, fotografías) por separado a `contacto@amunarquitectura.cl`. Si en el futuro se requiriera carga directa de archivos en la web, deberá evaluarse un plan de pago de Web3Forms o un almacenamiento dedicado (p. ej. Cloudflare R2 + Worker).
- **Autorespuestas y webhooks:** no incluidos en el plan gratuito y no requeridos para esta entrega.

---

## 12. Procedimiento ante una caída del servicio

1. **Mitigación automática en el sitio:** ante caída de Web3Forms, error HTTP 5xx, cuota agotada (`429`) o corte de red, el formulario conserva íntegros los datos ingresados por el visitante y muestra un acceso directo al WhatsApp oficial (`https://wa.me/56982827603`).
2. **Diagnóstico:** verificar estado del servicio de Web3Forms, la consola de red del navegador (código HTTP devuelto por `https://api.web3forms.com/submit`) y el consumo mensual en `https://app.web3forms.com`.
3. **Contingencia temporal:** si Web3Forms presenta indisponibilidad prolongada o se agota la cuota mensual antes de fin de mes, se puede actualizar la `accessKey` (si se migró a otra cuenta/plan) o redirigir temporalmente a WhatsApp modificando únicamente `js/web3forms-config.js` / `js/web3forms.js`.

---

## 13. Procedimiento para sustituir el proveedor en el futuro

La lógica de negocio y el diseño visual están desacoplados del proveedor:

1. **Actualizar configuración:** reemplazar `endpoint`, claves y metadatos en `js/web3forms-config.js`.
2. **Reemplazar adaptador de transporte:** modificar únicamente las funciones `buildWeb3FormsPayload()` y `submitToWeb3Forms()` dentro de `js/web3forms.js` para adaptarlas al contrato HTTP/JSON del nuevo proveedor (p. ej. Formspree, Cloudflare Pages Function propia, Resend, etc.).
3. **Actualizar captcha (si aplica):** reemplazar el loader de hCaptcha en `js/web3forms.js` (p. ej. por Cloudflare Turnstile) sin modificar los estados de validación, carga, éxito, error ni los estilos de `css/forms-web3.css`.

---

## 14. Consideraciones pendientes de privacidad (requiere aprobación legal)

Durante la auditoría del repositorio se constató que **actualmente el sitio no cuenta con una página ni enlace de Política de Privacidad publicada**. Solo existen casillas de consentimiento en los formularios:

- `contacto.html`: *«Acepto que AMÜN use estos datos para responder mi consulta.»*
- `asesoria.html`: *«Leí las condiciones de la asesoría y acepto que AMÜN use estos datos para responder mi solicitud.»*

**Acciones pendientes de definición y aprobación por parte del propietario / asesoría legal de AMÜN:**
- Publicar una Política de Privacidad que informe de manera transparente el tratamiento de datos personales de los visitantes y la transferencia técnica necesaria hacia los proveedores **Web3Forms** (enrutamiento de formularios) y **hCaptcha** (verificación antispam y telemetría de seguridad).
- Incorporar enlaces a dicha Política de Privacidad en el pie de página (`site-footer`) y junto a las casillas de consentimiento de ambos formularios.
- Evaluar las obligaciones aplicables bajo la normativa chilena de protección de datos personales (Ley N.º 19.628 y reforma Ley N.º 21.719).

*(No se redactaron ni publicaron textos legales ni declaraciones de cumplimiento sin aprobación previa.)*

---

## 15. Resultados de las pruebas realizadas

| Prueba | Método | Estado |
| :--- | :--- | :--- |
| Validación sintáctica JS (`node --check`) en `web3forms-config.js`, `web3forms.js`, `main.js` | Automatizada (Node.js v24) | Aprobada |
| Contrato de configuración (Access Key, Site Key, endpoint, asuntos, orígenes, WhatsApp) | Automatizada (Node.js) | Aprobada |
| Transporte Fetch POST JSON (`Accept: application/json`, sin `no-cors`, sin `redirect`, `Reply-To`) | Automatizada (Node.js) | Aprobada |
| Validación de éxito estricto (requiere HTTP 2xx + `success: true`, rechazo de JSON inválido) | Automatizada (Node.js) | Aprobada |
| Manejo de HTTP 429 (límite de uso), HTTP 500, corte de red y timeout (`AbortController`) | Automatizada (Node.js) | Aprobada |
| Validación de campos obligatorios, formato de correo y foco accesible (`contacto` y `asesoria`) | Automatizada (DOM E2E) | Aprobada |
| Bloqueo sin hCaptcha, expiración (`expired-callback`), error (`error-callback`) y reinicio | Automatizada (DOM E2E) | Aprobada |
| Prevención de envíos simultáneos y estado *Loading* (`Enviando solicitud...`) | Automatizada (DOM E2E) | Aprobada |
| Conservación de datos ante errores / incertidumbre y limpieza de campos solo tras éxito | Automatizada (DOM E2E) | Aprobada |
| Campos personalizados, etiquetas legibles, datos de empresa y WhatsApp secundario en Asesoría | Automatizada (DOM E2E) | Aprobada |
| Modo compacto hCaptcha en viewport estrecho (`320px`) y reinicio en `pageshow` (bfcache) | Automatizada (DOM E2E) | Aprobada |
| Seguridad y privacidad (cero `console.*` de datos personales/tokens, cero `localStorage`/`sessionStorage`, sin integraciones obsoletas activas) | Auditoría estática + Automatizada | Aprobada |
| Inspección visual en navegador real (Desktop/Tablet/Mobile y carga en vivo del iframe hCaptcha) | Navegador Chrome | No ejecutada (Chrome sin depuración remota activa en este entorno; verificar localmente antes del PR) |
| Envío real con resolución manual de hCaptcha y confirmación en `contacto@amunarquitectura.cl` | Manual por el propietario | Pendiente |
