# Progreso de Implementación — Integración Multicapa Páginas Interiores

Archivo de control y recuperación de estado para la integración de assets multicapa en `amunarquitectura.cl`.
Si la sesión se interrumpe, se puede retomar exactamente desde el paso pendiente.

Última actualización: 2026-11-18 22:42 (Hora local) — **COMPLETADO AL 100%**

---

## Estado Global de Fases

- [x] **Fase 1: Optimización de Assets Nuevos (Foto Media)**
  - [x] Actualizar `tools/optimize_assets.py` con la nueva ruta de Emir y los 2 nuevos archivos de `3 - Nosotros/3 - Foto Media/`.
  - [x] Ejecutar el pipeline de optimización de imágenes hacia `assets/img/`.
  - [x] Verificar reducción de peso (<400 KB para Foto Media) y calidad visual sin artefactos.

- [x] **Fase 2: Integración en Nosotras (`nosotros.html`) — 100% de Assets**
  - [x] Hero Head: Escenario SVG unificado de 4 capas con máscara `#crayonRoughNosotros` y animación orgánica del trazo rosa.
  - [x] Sección Nuestra Historia: Integrar las 2 capas de Toon (`nosotros-toon-01-fondo.webp` y `nosotros-toon-01-personaje.webp`).
  - [x] Sección Nuestra Fundadora: Integrar las 2 capas de Foto Media (`nosotros-foto-01-bg.webp` y `nosotros-foto-02-personaje.webp`).
  - [x] Sección CTA Final: Integrar el footer paisaje (`nosotros-footer-paisaje.webp`).
  - [x] CSS (`css/nosotros.css`): Animaciones, encuadre responsive y respeto a `prefers-reduced-motion`.
  - [x] Verificación local de `nosotros.html` en Chrome DevTools a 1871px y 390px.

- [x] **Fase 3: Integración en Contacto (`contacto.html`)**
  - [x] Hero Head: Escenario SVG unificado de 4 capas con máscara y animación del trazo rosa.
  - [x] CSS (`css/contacto.css`): Estilos para el escenario SVG del Head y animación.
  - [x] Mantener formulario y sidebar de WhatsApp completamente intactos.
  - [x] Verificación local de `contacto.html` en Chrome DevTools y corrección de artefacto `::after` antiguo.

- [x] **Fase 4: Integración en Servicios (`servicios.html`)**
  - [x] Hero Head: Escenario SVG unificado de 3 capas con máscara y animación del trazo rosa.
  - [x] Sección CTA: Integrar las 2 capas Toon (`servicios-toon-01-fondo.webp` y `servicios-toon-01-personaje.webp`).
  - [x] Preservar intacta la sección Matriz Servicios (a la espera de fotos de Emir).
  - [x] CSS (`css/servicios.css`): Estilos del escenario SVG y animación.
  - [x] Verificación local de `servicios.html` en Chrome DevTools.

- [x] **Fase 5: Sincronización, Git y Despliegue Oficial en Producción**
  - [x] Actualizar versionado de caché (`?v=6`) en las 3 páginas interiores.
  - [x] Confirmar códigos HTTP 200 en todas las rutas locales y assets.
  - [x] Git commit descriptivo y push a ramas `main` y `master` de `jeria88/amun-web`.
  - [x] Despliegue con `wrangler pages deploy` hacia `amun-arquitectura` (Cloudflare Pages: `https://41d20500.amun-arquitectura.pages.dev`).
  - [x] Verificación en vivo en `https://amunarquitectura.cl/` (todas las rutas responden HTTP 200).
  - [x] Registro final en la bitácora del proyecto.

---

## Revisión de la clienta (pptx `Descargas/revision de pagina web.pptx`) — 2026-11-27

Plan: `~/.claude/plans/home-nikka-proyectos-amun-web-flickering-creek-of-bae94ebc-1218-428c-b544-9a74f49eb811.md`
Servidor local: `python3 -m http.server 8765 --bind 127.0.0.1` (desde `amun-web/`).

- [x] Etapa 1 — menú (6 ítems) + barra 100px + botón WhatsApp (`site-chrome.css?v=2`, 4 páginas)
- [x] Etapa 2 — Inicio: hero, «¿Cuál es tu problema?» (6 tarjetas), «Analicemos», quitada «Sobre Amun» (`home.css?v=17`)
- [x] Etapa 3 — Servicios: hero, «¿Qué tramitamos?» (10), proceso grande, esquema permiso→recepción, FAQ 10+13 (`flow.css`)
- [x] Etapa 4 — Quiénes somos: 5 secciones nuevas (`flow.css`)
- [x] Etapa 5 — `asesoria.html` nueva (`asesoria.css`, `js/asesoria.js`)
- [x] Validación estructural: etiquetas y anclas OK en las 5 páginas
- [ ] Verificación visual desktop (~1600px) — index / servicios / nosotros / contacto / asesoria
- [ ] Verificación visual móvil (390px) — idem
- [ ] Correcciones visuales encontradas
- [ ] Commit + push `jeria88/amun-web`
- [ ] Deploy wrangler `amun-arquitectura` rama main + curl 200 en 5 rutas
- [ ] Bitácora `bitacora_port_arq.md`

### Log de verificación
- Desktop index: OK (hero, situaciones 3x2, Analicemos). Solapamiento texto/foto del hero es preexistente (igual en vivo). Título de pestaña actualizado.
- Desktop servicios: hero OK; trámites pasado a 5 columnas; FIX conflicto de clase .etapas (renombrada a .permiso-flujo); título proceso ensanchado a 380px. flow.css?v=3.
- Desktop nosotros: 5 secciones OK; foto Detrás de Amun agrandada (1.45fr).
- Desktop asesoria: hero, incluye, valores, 6 pasos (3+3), documentos+Importante, formulario OK. Prueba JS: mensaje WhatsApp arma los 11 campos rellenados.
- [x] Verificación desktop completa (contacto pendiente de mirada rápida: solo cambió menú)
- Móvil (iframe 390px; resize de ventana no achica viewport): index OK sin desborde; servicios OK (trámites 1 col, proceso 2x2, flujo, FAQ).
- FIX móvil angosto: título hero min(32px,8.2vw). Contacto desktop/móvil y menú hamburguesa (6 ítems) OK.
- [x] Verificación visual desktop y móvil completa (320/390/1468px). Sin errores de consola.
- [x] Commit 13b1580 + push a main y master
- [x] Deploy `wrangler pages deploy` → https://c118b509.amun-arquitectura.pages.dev ; amunarquitectura.cl: 5 rutas 200 y HTML igual al local (asesoria solo difiere por la ofuscación de email de Cloudflare).
- [x] Bitácora port-arq

### Pendientes de la clienta (vía Emir)
- Cifras, logos, testimonios, mapa de comunas (sección «Amun en cifras» no construida a propósito).
- Las 3 tarifas tienen la misma descripción (contradice el título de las 2 primeras).
- «Planos existentes … (solicítalo en el SII)»: probablemente es la DOM.
- Foto profesional real de Susana para «Detrás de Amun» (la actual parece no ser ella — inferido).
- Confirmar que contacto@amunarquitectura.cl recibe correo (MX Google; no probado).
- Recepción real de casos/adjuntos = backend aparte, a cotizar.
- 2026-11-27 ajuste: cuadro «¿Tu situación es diferente…?» → fondo blanco + sombra (home.css?v=19)
- [x] Ajuste cuadro desplegado: commit 5aa9dd3, deploy e40e9529; producción sirve home.css?v=19 con la sombra.

## Revisión 2 de la clienta (pptx `Descargas/revision de pagina web (1).pptx`) — 2026-12-07
- [x] Diapos 1–8 aplicadas, salvo el cambio de foto de portada (diapos 4 y 5), excluido por Franco.
- [x] Justificado de tarjetas con `js/justify.js` (sin cortar palabras). Franco descartó el corte por sílabas.
- [x] Asesoría: 6 pasos en esquema de línea (el boceto de la clienta traía 5: se mantuvo «visita a terreno»).
- Pendiente: foto «del sur» en la portada (hay que recomponer las capas y el contorno rosado).
- Probado solo en Chrome; falta mirar en iPhone.
