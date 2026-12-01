# AMÜN WEB — Repository Cleanup & Technical Sanitization Report

## Executive Summary

Se realizó una auditoría integral y limpieza técnica progresiva del repositorio `amun-web` sobre la rama independiente `chore/repository-cleanup` (creada a partir del commit funcional de referencia `9a0eb7a` en `master`, sin alterar la rama principal ni ejecutar operaciones remotas).

La intervención fue estrictamente técnica: eliminó **51 archivos en desuso** (47 assets gráficos/fuentes obsoletos, 2 licencias de fuentes eliminadas y 2 archivos de código legacy REV 02), **2.245 líneas de código muerto** (HTML/CSS/JS) y **10,32 MB** de peso muerto (**-55,4%** del tamaño total del repositorio excluyendo `.git`), además de corregir errores preexistentes de consola (404 de scripts expirados de Cloudflare) y un bloque CSS roto en `css/home.css`.

La validación técnica, funcional y visual pixel-a-pixel en escritorio (`1440×900`) y móvil (`390×844`) sobre las 5 rutas del sitio confirmó **0 regresiones visuales, 0 errores JS, 0 enlaces rotos y 100% equivalencia funcional y estética**.

---

## Repository Overview

- **Stack tecnológico:** Sitio web estático puro en **HTML5 + CSS3 + JavaScript vanilla** (sin framework frontend, sin `package.json`, sin bundler ni dependencias locales).
- **Tipografías activas:** Google Fonts (`League Spartan`, `DM Sans`, `Caveat`) cargadas vía `<link>` en las 5 páginas.
- **Despliegue:** Cloudflare Pages (proyecto `amun-arquitectura`, rama de producción `main`, desplegado directamente desde la raíz mediante `npx wrangler pages deploy .`).
- **Páginas activas (5 rutas):**
  - `index.html` — Inicio (hero multicapa SVG con máscara animada, 6 tarjetas de situaciones, diagnóstico, banda de métricas).
  - `servicios.html` — Servicios (hero multicapa SVG, 10 trámites, proceso 4 pasos, flujo permiso→recepción, CTA toon 2 capas, FAQ 23 ítems en 2 grupos).
  - `nosotros.html` — Quiénes somos (hero multicapa SVG, 5 secciones en flujo + CTA paisaje).
  - `contacto.html` — Contacto (hero multicapa SVG + fallback móvil, formulario interactivo y barra lateral WhatsApp).
  - `asesoria.html` — Asesoría online (reutiliza hero de contacto, 5 secciones en flujo y formulario que compone envío por correo o WhatsApp).
- **Arquitectura de estilos y scripts:**
  - Base compartida: `css/reset.css`, `css/variables.css`, `css/base.css`, `css/components.css`, `css/site-chrome.css`.
  - Interiores y flujo: `css/animations.css`, `css/flow.css`, `css/servicios.css`, `css/nosotros.css`, `css/contacto.css`, `css/asesoria.css`.
  - Inicio aislado: `css/home.css`.
  - Scripts activos: `js/main.js`, `js/home.js`, `js/animations.js`, `js/interior-hero.js`, `js/asesoria.js`.

---

## Removed Assets

Se eliminaron **49 archivos** en `assets/` y `assets/img/` cuya falta de uso fue verificada exhaustivamente en HTML, CSS, JS y ejecución en navegador (commit `9a576ee`):

### Fotografías y hero heredados de REV 02 / Maqueta 01 (7 archivos — 5,33 MB)
- `assets/arquitectura-sur.jpg` (1.143,4 KB)
- `assets/terreno-rural.jpg` (1.020,8 KB)
- `assets/diagnostico-consultoria.jpg` (801,4 KB)
- `assets/local-comercial.jpg` (769,5 KB)
- `assets/hero-dramatic.jpg` (765,3 KB)
- `assets/susana-workspace.jpg` (761,8 KB)
- `assets/hero-documentacion.webp` (67,2 KB)

### Fuentes locales heredadas y sus licencias (5 archivos — 75,0 KB)
El sitio utiliza exclusivamente `League Spartan`, `DM Sans` y `Caveat` vía Google Fonts; no existen referencias a Montserrat ni Source Sans Pro:
- `assets/montserrat-latin.woff2` (37,1 KB)
- `assets/source-sans-pro-400.woff2` (14,5 KB)
- `assets/source-sans-pro-600.woff2` (14,5 KB)
- `assets/LICENSE-Montserrat.txt` (4,4 KB)
- `assets/LICENSE-Source-Sans.txt` (4,5 KB)

### Capas PNG de versión anterior de Landing reemplazadas por SVG + WebP (7 archivos — 2,12 MB)
- `assets/img/hero-foto-principal.png` (624,0 KB)
- `assets/img/hero-landscape-urbano-trama.png` (551,4 KB)
- `assets/img/landing-personaje.png` (515,5 KB)
- `assets/img/landing-soy-susana.png` (212,1 KB)
- `assets/img/hero-drawing-rosa.png` (144,4 KB)
- `assets/img/landing-drawing-personaje.png` (49,0 KB)
- `assets/img/landing-drawing-soy-susana.png` (25,9 KB)

### Assets WebP de sección «Sobre Amun» eliminada y duplicados obsoletos (6 archivos — 1,27 MB)
- `assets/img/landing-toon-01.webp` (433,1 KB — reemplazado por `landing-toon-01-fondo.webp`)
- `assets/img/landing-footer-01-fondo.webp` (360,4 KB)
- `assets/img/landing-footer-01.webp` (296,0 KB)
- `assets/img/landing-toon-02.webp` (84,5 KB — reemplazado por `landing-toon-02-crayon.webp`)
- `assets/img/landing-footer-02-crayon.webp` (49,5 KB)
- `assets/img/landing-footer-02.webp` (46,2 KB)

### Recortes móviles de mockups sin referencias (12 archivos — 864,0 KB)
*(Se conservó `assets/img/m-contacto-hero.webp`, activo en `contacto.html` y `asesoria.html`.)*
- `assets/img/m-servicios-hero.webp`, `assets/img/m-nosotros-hero.webp`, `assets/img/m-nosotros-historia.webp`, `assets/img/m-nosotros-cta.webp`, `assets/img/m-inicio-diag.webp`, `assets/img/m-servicios-cta.webp`, `assets/img/m-nosotros-fundadora.webp`, `assets/img/m-inicio-sobre.webp`, `assets/img/m-servicio-3.webp`, `assets/img/m-servicio-1.webp`, `assets/img/m-servicio-4.webp`, `assets/img/m-servicio-2.webp`.

### Fondos de mockup muertos o sobrescritos con `background-image: none !important` (12 archivos — 835,8 KB)
*(Se conservó `assets/img/bg-contacto-form.webp`, activo en `.form` de `contacto.html`.)*
- `assets/img/bg-inicio-sobre.webp` (sin referencias).
- `assets/img/bg-servicios-areas.webp`, `assets/img/bg-servicios-proceso.webp`, `assets/img/bg-servicios-faq.webp`, `assets/img/bg-nosotros-historia.webp`, `assets/img/bg-nosotros-enfoque.webp`, `assets/img/bg-nosotros-fundadora.webp` (pertenecientes a secciones antiguas ya reemplazadas por `.flow`).
- `assets/img/bg-contacto-hero.webp`, `assets/img/bg-nosotros-hero.webp`, `assets/img/bg-nosotros-cta.webp`, `assets/img/bg-servicios-hero.webp`, `assets/img/bg-servicios-cta.webp` (anulados incondicionalmente por `background-image: none !important` y `::before { display: none !important }` en los CSS de cada página).

---

## Removed Code

### Archivos completos de código obsoleto eliminados (commit `6c0802f`)
- `assets/amun.css` (1.431 líneas, 31,1 KB) — hoja de estilos REV 02 (tema claro/oscuro), sin referencias.
- `assets/amun.js` (306 líneas, 11,3 KB) — motor interactivo REV 02 (theme switcher, video, prequal), sin referencias.

### Scripts inyectados residuales de Cloudflare eliminados (commit `6c0802f`)
- Eliminados 4 bloques `<script>` efímeros de `/cdn-cgi/challenge-platform/scripts/jsd/main.js?ray=...` presentes al final de `index.html`, `servicios.html`, `nosotros.html` y `contacto.html`. Eran artefactos de una descarga previa de HTML servido por Cloudflare con ray IDs expirados que generaban errores 404 en consola local.

### JavaScript muerto eliminado (commit `6c0802f`)
- `js/main.js`: eliminada `initNavbar()` y su event listener `scroll`, que alternaba la clase `.scrolled` sin ningún estilo CSS ni consumidor en todo el repositorio.
- `js/animations.js`: eliminados selectores de componentes inexistentes (`.cargo`, `.faq-item`, `.price-card*`, `cite`, `.quote-card`, `.situ-col`, `.svc`, `.pilar`, `.metric`, `.trust-item`, `.pasos-m`, `.paso-arrow`, `footer.footer`, `.vdiv`, `.nota`, `.quote-mark`), bloque inalcanzable de `.navbar` (reemplazado por `.site-header`) y la función inalcanzable `animateCount()` (`[data-count]` no existe en ningún HTML).

### CSS y estilos inline eliminados (commit `fdb0858`)
- `servicios.html` y `nosotros.html`: eliminados bloques `<style>` inline completos correspondientes a secciones reemplazadas y overrides muertos.
- `contacto.html` y `asesoria.html`: eliminadas reglas inline muertas (`.hero { --h: 560 }` anulada y `.footer--white*` del footer antiguo).
- `css/base.css`: eliminado `@import` duplicado de Google Fonts (ya cargado vía `<link>` en los 5 HTML) y 18 clases utilitarias sin uso (`.container`, `.section-padding`, `.lead`, `.accent-midnight`, `.script-note`, `.grid-*`, `.flex-*`, `.text-*`, `.sr-only`).
- `css/components.css`: eliminados bloques completos del header antiguo (`.navbar*`, `.brand*`), footer antiguo (`.footer*`) y utilidades sin uso (`.d-only`, `.fs`, `.btn-circle`, `.ico-blue/pink/black`, `.vdiv`).
- `css/home.css`: eliminados estilos del header/footer antiguos de Home (`.home-header*`, `.home-footer*`, `.home-brand*`, `.navbar__*`), duplicado consecutivo de `.home-hero`/`.home-hero__sky`, selectores antiguos del hero previo al SVG (`.home-hero__city`, `.home-hero__portrait`, `.home-hero__stroke`, `.draw-stroke`), `.home-action--outline`, `.situation__icon--rose` y bloque duplicado con error de sintaxis en `@media (prefers-reduced-motion:reduce)`.
- `css/servicios.css`: eliminados estilos de secciones reemplazadas (`.areas`, `.proceso`, `.faq`, `.svc*`, `.paso*`, `.pasos-m`, `.vdiv`, `.d-only`, `.m-only`, `.hero-content`).
- `css/nosotros.css`: eliminados estilos de secciones reemplazadas (`.historia*`, `.enfoque*`, `.fundadora*`, `.pilar*`, `.cargo`, `.vdiv`, `.d-only`, `.m-only`, `.rep-content`).
- `css/contacto.css`: eliminados `.hero .rep-content` y overrides redundantes `.hero::before`/`.hero::after` en `@media (min-width:1200px)`.
- `css/animations.css`: eliminadas animaciones de selectores inexistentes (`[data-a="fade"]`, `.vdiv`, `[data-a="write"]`, `.quote-mark`, `.navbar__inner`, `.svc-more`).
- `css/variables.css`: eliminadas 46 variables CSS custom properties no referenciadas, conservando los 20 tokens activos.

---

## Removed Dependencies

No aplica: el repositorio no utiliza gestor de paquetes (`package.json`, lockfiles ni `node_modules`). La única dependencia externa activa son las fuentes web de Google Fonts (`League Spartan`, `DM Sans`, `Caveat`), que se conservaron intactas (eliminando únicamente su carga duplicada vía `@import` en `css/base.css`).

---

## Modified Files

| Archivo | Intervención realizada |
| --- | --- |
| `index.html` | Eliminado script residual expirado de Cloudflare Challenge. |
| `servicios.html` | Eliminado bloque `<style>` inline muerto (incluyendo refs a `bg-*.webp`) y script residual de Cloudflare. |
| `nosotros.html` | Eliminado bloque `<style>` inline muerto (incluyendo refs a `bg-*.webp`) y script residual de Cloudflare. |
| `contacto.html` | Eliminadas reglas inline muertas (`.hero` `bg-contacto-hero.webp`, `.footer--white*`) y script residual de Cloudflare. |
| `asesoria.html` | Eliminada regla inline muerta `.hero` (`bg-contacto-hero.webp`). |
| `css/variables.css` | Eliminadas 46 variables CSS no utilizadas. |
| `css/base.css` | Eliminado `@import` duplicado de Google Fonts y 18 clases utilitarias sin uso. |
| `css/components.css` | Eliminados estilos heredados de `.navbar`, `.brand`, `.footer` y utilidades sin uso. |
| `css/animations.css` | Eliminadas animaciones de selectores/componentes inexistentes. |
| `css/home.css` | Eliminados estilos heredados de header/footer/hero previo, duplicados y bloque `@media` con error de sintaxis. |
| `css/servicios.css` | Eliminados estilos de secciones antiguas reemplazadas por `flow.css`. |
| `css/nosotros.css` | Eliminados estilos de secciones antiguas reemplazadas por `flow.css`. |
| `css/contacto.css` | Eliminados selectores muertos `.rep-content` y reglas anuladas. |
| `js/main.js` | Eliminada función `initNavbar()` y listener `scroll` sin consumidor CSS. |
| `js/animations.js` | Eliminados selectores muertos, bloque inalcanzable `.navbar` y `animateCount()`. |
| `.gitignore` | Ampliado con exclusiones estándar (`Thumbs.db`, `*.log`, `.env`, `.env.*`, `node_modules/`). |
| `CLEANUP_REPORT.md` | Creado este informe técnico de la intervención. |

---

## Before / After

Mediciones verificadas directamente sobre el árbol de trabajo (excluyendo `.git`; las métricas *After* reflejan el código del sitio antes de agregar `CLEANUP_REPORT.md`):

| Métrica | Before (`9a0eb7a`) | After (`951dd4c`) | Diferencia | Reducción |
| --- | ---: | ---: | ---: | ---: |
| Archivos totales (excl. `.git`) | 114 | 63 | -51 | **-44,7%** |
| Assets gráficos y fuentes (`png/jpg/webp/svg/woff2`) | 84 | 37 | -47 | **-56,0%** |
| Archivos de código (`html/css/js/py`) | 25 | 23 | -2 | **-8,0%** |
| Líneas de código (`html/css/js/py`) | 5.841 | 3.596 | -2.245 | **-38,4%** |
| Peso total de CSS | 144,2 KB | 87,7 KB | -56,5 KB | **-39,2%** |
| Peso total de JS | 27,5 KB | 14,2 KB | -13,3 KB | **-48,4%** |
| Peso total de assets | 18,30 MB (19.188.818 B) | 8,06 MB (8.454.839 B) | -10,24 MB | **-55,9%** |
| Tamaño total del proyecto (excl. `.git`) | 18,62 MB (19.529.419 B) | 8,30 MB (8.705.253 B) | -10,32 MB | **-55,4%** |
| Dependencias npm / bundle de build | N/A (estático puro) | N/A (estático puro) | — | — |
| Selectores CSS con clases inexistentes | 101 tokens en 7 archivos | 0 en los 12 archivos | -101 | **-100%** |
| Errores 404 de consola en pruebas locales (10 cargas) | 9 (8 Cloudflare + 1 favicon) | 1 (solo `/favicon.ico` preexistente) | -8 | **-88,9%** |

---

## Pending Review

Elementos clasificados como **REQUIRES REVIEW** que se conservaron deliberadamente por precaución y trazabilidad:

1. **Identidad de marca y favicons no enlazados (10 archivos — 215,9 KB):**
   - `assets/favicon.png`, `assets/favicon.svg`, `assets/apple-touch-icon.png`, `assets/logo-amun-mark.svg`, `assets/logo-amun-dark.png`, `assets/logo-amun-dark.svg`, `assets/logo-amun-original.png`, `assets/logo-amun-pink.png`, `assets/logo-amun-white.png`, `assets/logo-amun-white.svg`.
   - *Motivo:* No están referenciados en el HTML actual (el navbar renderiza el logotipo con texto HTML y no existe `<link rel="icon">`, lo cual genera un 404 en `/favicon.ico`). Se conservaron porque son activos oficiales de marca útiles para enlazar el favicon o futuras iteraciones de diseño.
2. **Capas hero activas idénticas byte-a-byte entre páginas interiores (~1,31 MB deduplicables):**
   - `contacto-head-01-bg.webp` === `nosotros-head-01-bg.webp` (219,1 KB)
   - `contacto-head-02-fondo.webp` === `nosotros-head-02-fondo.webp` (437,3 KB)
   - `contacto-head-03-personaje.webp` === `nosotros-head-03-personaje.webp` === `servicios-head-02-personaje.webp` (259,3 KB × 3)
   - `contacto-head-04-crayon.webp` === `nosotros-head-04-crayon.webp` === `servicios-head-03-crayon.webp` (70,8 KB × 3)
   - *Motivo:* Se conservaron separadas para no sustituir referencias activas ni acoplar páginas si el equipo de diseño entrega variaciones por página más adelante. Unificarlas en una futura iteración ahorraría ~1,31 MB adicionales y mejoraría el caché compartido entre rutas.
3. **`tools/optimize_assets.py` (4,9 KB):**
   - Contiene rutas Linux absolutas de otro equipo (`/home/nikka/...`) y mapeos antiguos (`landing-toon-01.webp`, `landing-footer-*.webp`), pero documenta el pipeline Pillow y calidades WebP (85/88/90) del proyecto. Conviene actualizar sus rutas a relativas o archivarlo según el flujo del equipo.
4. **`PROGRESS.md` (6,3 KB):**
   - Bitácora histórica de sesiones anteriores que incluye la sección `Pendientes de la clienta (vía Emir)` con definiciones comerciales aún abiertas. Se conservó para no perder ese contexto.
5. **`README.md` (0,8 KB):**
   - Contiene el comando vigente de despliegue en Cloudflare Pages (`wrangler pages deploy`), aunque su sección `Estructura` sigue describiendo la antigua Maqueta 01. Conviene actualizar esa descripción en una etapa posterior.
6. **Versionado de caché en URLs (`?v=...`) y propiedades sobrescritas en `css/home.css`:**
   - Se mantuvieron los query strings existentes (`?v=19`, `?v=7`, etc.) y la cascada original de `home.css` para no alterar cachés ni especificidad sin una etapa de refactorización dedicada.

---

## Validation Results

Todas las verificaciones se ejecutaron contra servidor HTTP local (`http://127.0.0.1:8765`) utilizando Chromium headless (Microsoft Edge Chromium engine) en escritorio (`1440×900`) y móvil (`390×844`):

### 1. Validación estática y de integridad
- **Sintaxis JS (`node --check`):** 5/5 archivos en `js/` sin errores.
- **Balanceo sintáctico CSS:** 12/12 archivos en `css/` balanceados correctamente y 0 selectores de clases inexistentes.
- **Enlaces internos, anclas y assets:** 213 referencias (`href`, `src`, `#anclas` locales y entre páginas) verificadas en las 5 páginas — **0 rotas**.

### 2. Validación en navegador (5 rutas × 2 viewports = 10 pruebas)
| Ruta | Viewport | Dimensiones (Before → After) | Overflow X | Imágenes rotas | Errores JS | 404 |
| --- | --- | --- | :---: | :---: | :---: | :---: |
| `index.html` | Desktop 1440px | `1425×2737` → `1425×2737` | No | 0 | 0 | 1 (`/favicon.ico` preexistente) |
| `servicios.html` | Desktop 1440px | `1425×4989` → `1425×4989` | No | 0 | 0 | 0 |
| `nosotros.html` | Desktop 1440px | `1425×4417` → `1425×4417` | No | 0 | 0 | 0 |
| `contacto.html` | Desktop 1440px | `1425×1928` → `1425×1928` | No | 0 | 0 | 0 |
| `asesoria.html` | Desktop 1440px | `1425×4811` → `1425×4811` | No | 0 | 0 | 0 |
| `index.html` | Mobile 390px | `390×4913` → `390×4913` | No | 0 | 0 | 0 |
| `servicios.html` | Mobile 390px | `390×8890` → `390×8890` | No | 0 | 0 | 0 |
| `nosotros.html` | Mobile 390px | `390×6582` → `390×6582` | No | 0 | 0 | 0 |
| `contacto.html` | Mobile 390px | `390×3430` → `390×3430` | No | 0 | 0 | 0 |
| `asesoria.html` | Mobile 390px | `390×8261` → `390×8261` | No | 0 | 0 | 0 |

### 3. Validación funcional (sin envíos reales a producción)
- **Menú móvil hamburguesa (`index.html`, 390px):** abre/cierra correctamente, `aria-expanded` sincronizado y muestra los 6 enlaces de navegación.
- **Acordeón FAQ (`servicios.html`):** 23 preguntas detectadas; apertura y cierre nativo de `<details>` verificado.
- **Validación de formularios (`contacto.html` y `asesoria.html`):** `checkValidity()` bloquea envío vacío correctamente; `<details class="f-empresa">` en `asesoria.html` despliega sin errores.
- **Botón volver arriba (`.back-to-top`):** aparece al hacer scroll >400 px (`is-visible: true`).

### 4. Comparación visual pixel-a-pixel (20 capturas: 10 completas + 10 hero)
- **19 de 20 capturas PNG:** **100% idénticas byte-a-byte** respecto a la línea base.
- **`desktop-index.png`:** diferencia localizada exclusivamente en la franja inferior `.home-metrics` (`y = 2519..2594`, 0,25% del área) porque en la captura final la animación scroll-reveal de las 3 métricas completó su entrada (`opacity: 1`), mientras todo el resto de la página (`y = 0..2518` y footer) es **100% idéntico pixel-a-pixel**.

---

## Rollback Instructions

La rama original `master` no fue modificada y permanece intacta en el commit funcional de referencia `9a0eb7a`.

- **Volver de inmediato a la versión original (sin perder la rama de limpieza):**
  ```bash
  git checkout master
  ```
- **Revertir una etapa puntual dentro de `chore/repository-cleanup`** (sin reescribir historial):
  ```bash
  # Etapas registradas:
  # 9a576ee — Eliminación de 49 assets sin uso
  # 6c0802f — Eliminación de código muerto (REV 02, Cloudflare scripts, JS muerto)
  # fdb0858 — Limpieza de CSS, estilos inline y tokens
  # 951dd4c — Actualización de .gitignore
  git revert <commit-hash>
  ```
- **Descartar por completo la rama de limpieza (si se decide no integrarla):**
  ```bash
  git checkout master
  git branch -D chore/repository-cleanup
  ```
