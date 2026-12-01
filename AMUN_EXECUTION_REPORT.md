# AMÜN WEB — Execution Report (`design/homepage-final-refinement`)

Fecha: 2026-12-01  
Rama local: `design/homepage-final-refinement` (creada desde `chore/repository-cleanup`, preservando cambios preexistentes)

## 0. Preparación del entorno y línea base

- **Stack identificado:** Sitio estático HTML5 + CSS modular (`css/reset.css`, `css/variables.css`, `css/base.css`, `css/components.css`, `css/home.css`, `css/site-chrome.css`) + JavaScript vanilla (`js/main.js`, `js/home.js`). Sin bundler ni dependencias de Node en el proyecto.
- **Cambio preexistente preservado:** Eliminación de BOM UTF-8 en línea 1 de `index.html`.
- **Servidor local:** Servidor HTTP estático en `http://127.0.0.1:8765` (Node.js built-in, sin instalar dependencias).
- **Verificación visual automatizada:** Inspección vía Chrome Headless + CDP (script temporal en directorio scratch, fuera del repositorio). Nota: `chrome_devtools` MCP no encontró `DevToolsActivePort` porque el navegador del usuario no tenía remote debugging activo; se resolvió autónomamente usando Chrome instalado en el sistema con perfil temporal.
- **Línea base (1440px / 390px):**
  - Fuentes cargadas: `League Spartan`, `DM Sans`, `Caveat`.
  - Errores de consola: 0.
  - Desbordamiento horizontal: `false`.
  - Inspección de canal alfa de assets del Hero (`2560x1440` WebP): las 4 capas (`hero-01-bg.webp`, `hero-02-ciudad.webp`, `hero-03-arboles.webp`, `hero-04-susana.webp`) poseen canal alfa transparente verdadero (`a=0`) bajo el recorte orgánico inferior (`y ≈ 1227..1439`). No hay fondo blanco horneado en las imágenes; la franja blanca provenía del fondo blanco de `.home-hero.dotted`.
  - Capturas de línea base: `C:\Users\emire\.gemini\antigravity\brain\d050849c-cfa0-4b8e-8b65-c4f7f4ed1df5\scratch\baseline\`

---

## 1. P01 — Hero principal

- **Estado:** Completado y verificado visualmente (1920px, 1440px, 768px, 390px)
- **Correcciones implementadas:**
  - **Contenedor semitransparente (`.home-hero__box`):** Se envolvió antetítulo, titular, bajada y ambos botones CTA en un contenedor con fondo semitransparente rosa suave (`rgba(250, 204, 226, .62)` en desktop/tablet y `.88` en móvil), `border-radius: 16px` (`14px` en móvil) y padding equilibrado. La transparencia se aplica únicamente al fondo del contenedor, preservando los colores y contraste originales de textos y botones sin glassmorphism excesivo.
  - **Transición continua Hero → Servicios:** Se verificó que los 4 assets WebP del Hero poseen canal alfa real bajo el borde orgánico (`y ≈ 1227..1439`). Se incorporó `<rect class="hero-layer hero-layer--blue-fill" x="-500" y="1160" width="3560" height="420" fill="#384D95" />` dentro del mismo `viewBox` SVG del Hero (y fondo `#384D95` con cielo superior en móvil) logrando continuidad orgánica 100% exacta con `--home-blue` (`#384D95`) en todas las resoluciones sin modificar los archivos de imagen.
  - **Firma manuscrita (`.home-hero__note`):** Ajustado posicionamiento a `right: clamp(4%, 6.5vw, 9%)` en desktop y `top: 6%; right: 3%` en tablet (601–999px) para evitar superposición sobre el hombro/rostro de Susana y replicar la referencia corregida.
- **Archivos modificados:** `index.html`, `css/home.css` (versionado a `?v=20`)
- **Verificación:** 0 errores en consola, 0 desbordamientos horizontales, todas las fuentes e imágenes cargadas. Capturas en `scratch/p01/`.

---

## 2. P02 — Sección de problemas y servicios

- **Estado:** Completado y verificado visualmente (1440px, 1024px, 768px, 390px)
- **Correcciones implementadas:**
  - **Encabezado:** Antetítulo y título conservados alineados a la izquierda; bajada reemplazada por `"Te ayudamos a entenderlo y encontrar el camino para resolverlo."` y centrada horizontalmente respecto del bloque de tarjetas.
  - **Textura de fondo:** Aplicado patrón CSS `radial-gradient` de puntos sutiles blancos (`rgba(255,255,255,.15)`, `18px 18px`, mismo ritmo gráfico que `.dotted`) sobre `--home-blue`, con transición superior suave de `42px` para eliminar cualquier corte visible con el Hero.
  - **Iconografía y títulos:** Iconos ampliados a `54x54px` (`48x48px` en móvil), grosor uniforme `stroke-width: 2`, centrados en magenta corporativo; títulos centrados en azul corporativo.
  - **Alineación uniforme sin alturas fijas:** Implementado mediante CSS `subgrid` de 5 pistas (`icon`, `h3`, `situation__problem`, `situation__answer`, `situation__links`) en desktop/tablet y `flex` en móvil. Verificado por DOM: las 3 tarjetas por fila comparten exactamente la misma coordenada Y en cada nivel (Fila 1: `icon 1097 / h3 1165 / problem 1232 / answer 1289 / links 1356`; Fila 2: `icon 1492 / h3 1560 / problem 1627 / answer 1728 / links 1796`).
  - **Redacción y jerarquía tipográfica:** Aplicados ajustes exactos de contenido en Tarjeta 01 y Tarjeta 03, e incorporadas etiquetas semánticas `<strong>` en 1–2 conceptos clave por párrafo en las 6 tarjetas.
  - **Rediseño de botones:** Botón principal `"Ver servicio"` expandido (`flex: 1`, `min-height: 48px`, `16px` bold, flecha alineada a la derecha) y botón secundario WhatsApp convertido a botón cuadrado compacto (`48x48px`, fondo azul corporativo, ícono SVG blanco reutilizado del header) con `aria-label` descriptivo único en cada tarjeta.
  - **Tarjeta horizontal inferior:** Conservada sin alteraciones sustanciales.
- **Archivos modificados:** `index.html`, `css/home.css` (versionado a `?v=21`)
- **Commit P01:** `cb7c920`
- **Verificación:** 0 errores en consola, 0 desbordamientos horizontales, alineación verificada por coordenadas DOM y capturas en `scratch/p02/`.

---

## 3. P03 — Sección de asesoría online

- **Estado:** Completado y verificado visualmente (1920px, 1440px, 1280px, 1024px, 768px, 390px)
- **Correcciones implementadas:**
  - **Aumento del asset ilustrado (`.home-diagnosis__art` / `.home-diagnosis__stage`):** Expandido desde el borde izquierdo del viewport (`margin-left: calc((1160px - 100vw)/2)`, `width: min(calc(100% + (100vw - 1160px)/2), 43vw, 780px)`, `preserveAspectRatio="xMinYMax meet"`, `aspect-ratio: 1672 / 941`), alcanzando ~41–43% del ancho desktop sin deformación ni recortes, conservando la figura humana, edificios, vegetación y la animación progresiva del trazo magenta.
  - **Reposicionamiento de `"Arquitectura sin complicaciones"` (`.home-diagnosis__note`):** Al ajustar `.home-diagnosis__art` al `aspect-ratio` exacto del SVG (`align-self: end; height: auto`), el texto manuscrito quedó anclado en `top: 4%; left: 54%` sobre la zona superior derecha junto a la cabeza del personaje y el arco magenta, manteniendo consistencia en todas las resoluciones.
  - **Simplificación del contenido central:** Eliminado el bloque introductorio `"¿No sabes por dónde empezar?"`, su línea vertical magenta y las reglas CSS asociadas (`.home-diagnosis__kicker`) exclusivamente en `index.html`.
  - **Jerarquía tipográfica:** Agregadas etiquetas `<strong>` selectivas en **situación actual**, **requisitos que aplican** y **próximos pasos** dentro del párrafo de `"Analicemos"`.
  - **Tarjeta de precio (`.home-price`):** Aumentado tamaño y presencia de la etiqueta `"Valor desde"` (`padding: 9px 24px`, `font-size: 17px`, `font-weight: 700`), ajustada proporción de `$50.000 + IVA` (`clamp(34px, 2.9vw, 42px)`) para mantenerlo como elemento dominante, y refinados espaciados/CTA en 1024px. Conservados todos los ítems, precio, borde magenta, funcionalidad del botón, indicadores inferiores y footer.
- **Archivos modificados:** `index.html`, `css/home.css` (versionado a `?v=22`)
- **Commit P02:** `69b30c7`
- **Verificación:** 0 errores en consola, 0 desbordamientos horizontales en 6 viewports. Capturas en `scratch/p03/`.

---

## 4. P04 — Control de calidad integral

- **Estado:** Completado y validado integralmente
- **Correcciones implementadas en QA:**
  - **Posicionamiento Hero en rango 1000–1240px (1024px):** Durante la auditoría visual a `1024px` se detectó que `.home-hero__note` ("Susana Ibarra Villena / Arquitecta UM") rozaba el rostro de Susana y `.home-hero__box` quedaba muy cerca del borde del trazo magenta. Se agregó un ajuste específico `@media (min-width:1000px) and (max-width:1240px)` para ubicar la firma en el cielo despejado (`top: 6%; right: 3%`) y equilibrar el ancho del contenedor semitransparente (`max-width: min(490px, 50%)`). Verificado visualmente en nueva captura `1024px`.
- **Resultados de pruebas responsive (`index.html`):**

| Viewport | Overflow horizontal | Imágenes rotas | Fuentes cargadas | Errores consola | Estado |
| --- | --- | --- | --- | --- | --- |
| `1920px` | No (`1920 / 1920`) | 0 (7 capas SVG OK) | League Spartan, DM Sans, Caveat | 0 | Aprobado |
| `1440px` | No (`1440 / 1440`) | 0 (7 capas SVG OK) | League Spartan, DM Sans, Caveat | 0 | Aprobado |
| `1280px` | No (`1280 / 1280`) | 0 (7 capas SVG OK) | League Spartan, DM Sans, Caveat | 0 | Aprobado |
| `1024px` | No (`1024 / 1024`) | 0 (7 capas SVG OK) | League Spartan, DM Sans, Caveat | 0 | Aprobado (ajustado en P04) |
| `768px` | No (`768 / 768`) | 0 (7 capas SVG OK) | League Spartan, DM Sans, Caveat | 0 | Aprobado |
| `390px` | No (`390 / 390`) | 0 (7 capas SVG OK) | League Spartan, DM Sans, Caveat | 0 | Aprobado |
| `360px` | No (`360 / 360`) | 0 (7 capas SVG OK) | League Spartan, DM Sans, Caveat | 0 | Aprobado |

- **Verificación de regresiones en páginas interiores (1440px y 390px):**
  - `servicios.html`: 0 errores consola, 0 overflow, 0 imágenes rotas.
  - `nosotros.html`: 0 errores consola, 0 overflow, 0 imágenes rotas.
  - `asesoria.html`: 0 errores consola, 0 overflow, 0 imágenes rotas.
  - `contacto.html`: 0 errores consola, 0 overflow, 0 imágenes rotas.
- **Verificaciones técnicas y accesibilidad:**
  - Balance de llaves CSS (`css/home.css`): 262 abiertas / 262 cerradas (`OK`).
  - Integridad de enlaces locales en `index.html`: 43 enlaces/activos verificados, 0 rutas faltantes.
  - Anotaciones verdes `#66FF00` en código: `false` (ninguna incorporada).
  - Accesibilidad botones solo-ícono: los 6 botones de WhatsApp poseen `aria-label` descriptivo único y SVG marcado con `aria-hidden="true"`; 0 enlaces vacíos sin `aria-label`.
  - Animaciones preservadas: `drawCrayonStroke` (Hero) y `drawCrayonDiagnosis` (Asesoría) activas y compatibles con `prefers-reduced-motion`.
  - Continuidad Hero → Servicios: `heroToSituationsGapPx = 0`.
  - Escala del asset en Asesoría: `40.5%–42.7%` del ancho desktop, anclado a `left: 0`.
- **Resultado de compilación:** Sitio estático sin paso de build/bundler (`HTML/CSS/JS` puro). Validación estructural, sintaxis CSS, carga HTTP 200 de recursos y ejecución en Chrome Headless aprobadas sin errores.
- **Archivos modificados en todo el encargo:**
  - `index.html` (versionado final `css/home.css?v=23`)
  - `css/home.css`
  - `AMUN_EXECUTION_REPORT.md`
- **Commits locales en rama `design/homepage-final-refinement`:**
  - `cb7c920` — `feat(home): refine hero translucent box, blue bottom transition, and signature (P01)`
  - `69b30c7` — `feat(home): refine service cards layout, dots texture, typography, and buttons (P02)`
  - `b464f6a` — `feat(home): enlarge consultation artwork, simplify copy, and refine price card (P03)`
  - Commit P04 (ver `git log` tras cierre de esta etapa).
- **Capturas comparativas generadas (fuera del repositorio):**
  - Línea base: `C:\Users\emire\.gemini\antigravity\brain\d050849c-cfa0-4b8e-8b65-c4f7f4ed1df5\scratch\baseline\`
  - Etapa P01: `C:\Users\emire\.gemini\antigravity\brain\d050849c-cfa0-4b8e-8b65-c4f7f4ed1df5\scratch\p01\`
  - Etapa P02: `C:\Users\emire\.gemini\antigravity\brain\d050849c-cfa0-4b8e-8b65-c4f7f4ed1df5\scratch\p02\`
  - Etapa P03: `C:\Users\emire\.gemini\antigravity\brain\d050849c-cfa0-4b8e-8b65-c4f7f4ed1df5\scratch\p03\`
  - Etapa P04 (7 viewports): `C:\Users\emire\.gemini\antigravity\brain\d050849c-cfa0-4b8e-8b65-c4f7f4ed1df5\scratch\p04\`
  - Páginas interiores: `C:\Users\emire\.gemini\antigravity\brain\d050849c-cfa0-4b8e-8b65-c4f7f4ed1df5\scratch\p04-interior\`
- **Limitaciones / observaciones preexistentes (fuera de alcance P01–P03):**
  - El navegador devuelve `404` para `/favicon.ico` raíz (preexistente en el repositorio; los favicons existen en `assets/favicon.*` pero `index.html` no declara `<link rel="icon">`). No se modificó por estar fuera del alcance.
  - En `1024px`, el texto derecho del footer compartido (`css/site-chrome.css`) queda muy ajustado al borde derecho (preexistente en `site-chrome.css`, fuera del alcance de `home.css`).
  - No se ejecutó `git push`, `merge` a `main`/`master` ni deploy a Cloudflare Pages, conforme a las restricciones globales.
