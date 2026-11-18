# Progreso de Implementación — AMUN Arquitectura Web Oficial

Archivo de control de etapas y estado de ejecución del plan de integración y despliegue oficial en `amunarquitectura.cl`.

Última actualización: 2026-11-18 18:25 (Hora local)

---

## Resumen de Etapas

- [x] **Etapa 1: Ingesta y Respaldo del Código de Emir**
  - [x] Respaldo de seguridad de la versión previa en `_backup_previo/`.
  - [x] Descarga de las 4 páginas HTML (`index.html`, `servicios.html`, `nosotros.html`, `contacto.html`) desde `amun-v2.emiresparza-xyz.chatgpt.site`.
  - [x] Descarga de la suite modular CSS (`reset`, `variables`, `base`, `components`, `site-chrome`, `home`, `animations`, `servicios`, `nosotros`, `contacto`).
  - [x] Descarga de los scripts JS (`main.js`, `home.js`, `animations.js`).
  - [x] Descarga de activos base para páginas interiores (33 imágenes WebP/PNG).

- [x] **Etapa 2: Pipeline de Optimización de Assets (`AMUN - ASSETS a`)**
  - [x] Creación de `tools/optimize_assets.py`.
  - [x] Conversión y optimización a WebP de las 5 capas del Hero de Landing:
    - `Hero - 01 - BG Acuarela.png` -> `hero-01-bg.webp` (411.9 KB, -75.2%)
    - `Hero - 02 - Ciudad.png` -> `hero-02-ciudad.webp` (555.6 KB, -87.1%)
    - `Hero - 03 - Arboles.png` -> `hero-03-arboles.webp` (701.2 KB, -81.9%)
    - `Hero - 04 - Personaje.png` -> `hero-04-susana.webp` (176.8 KB, -84.2%)
    - `Hero - 05 - Linea Crayon.png` -> `hero-05-crayon.webp` (83.0 KB, -42.0%)
  - [x] Conversión y optimización de piezas Toon y Footer:
    - `Toon - 01 - Fondo y Personaje.png` -> `landing-toon-01.webp` (433.1 KB, -83.6%)
    - `Toon - 02 - Linea Crayon.png` -> `landing-toon-02.webp` (84.5 KB, -39.0%)
    - `Footer - 01 - Fondo.png` -> `landing-footer-01.webp` (296.0 KB, -84.4%)
    - `Footer - 02 - Linea Crayon.png` -> `landing-footer-02.webp` (46.2 KB, -43.0%)
  - [x] Procesamiento de activos de Servicios, Nosotros y Contacto (ahorro global: de 36.21 MB a 6.78 MB, -81.3%).

- [x] **Etapa 3: Integración Multicapa y Animación Progresiva del Crayón**
  - [x] Reestructuración del Hero en `index.html` con escenario `.home-hero__stage` y las 5 capas alineadas a 2560x1440.
  - [x] Implementación de máscara SVG con curva Bézier cúbica continua que sigue exactamente el trazo del crayón (100% de cobertura).
  - [x] Animación manual progresiva con `@keyframes drawCrayonStroke` animando `stroke-dashoffset` de 1 a 0 durante 2.4s con aceleración bezier (.25, .46, .45, .94) y retardo coordinado.
  - [x] Corrección de reglas en `home.css` que aplicaban `.home-page:not(.home-js)` de inmediato anulando el estado inicial.
  - [x] Animación escalonada para Diagnóstico y Sobre AMUN.

- [x] **Etapa 4: Unificación y Verificación de Páginas Interiores**
  - [x] Armonización del header (`site-chrome.css`) y navegación activa en las 4 páginas.
  - [x] Preconnect para Google Fonts en las 4 páginas.
  - [x] Verificación de código HTTP 200 en todas las rutas y assets locales.
  - [x] Commit descriptivo y push a GitHub (`jeria88/amun-web`, ramas `master` y `main`).

- [x] **Etapa 5: Despliegue en Producción Oficial (`amunarquitectura.cl`)**
  - [x] Despliegue en Cloudflare Pages (`amun-arquitectura`) rama `main`.
  - [x] Verificación de código HTTP 200 en `https://amunarquitectura.cl`.
