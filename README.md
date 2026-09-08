# Amun Arquitectura — Web (Maqueta 01)

Sitio estático del cliente Amun Arquitectura (vía Emir), reemplaza la versión anterior en producción.

**Producción:** https://amun-arquitectura.pages.dev

## Estructura

- `index.html` — página completa, autocontenida (imágenes y fuentes embebidas en base64, sin dependencias externas).
- `assets/` — material fuente original (imágenes, logos, fuentes) sin referenciar por `index.html`; queda como respaldo para futuras ediciones, no se sirve en producción.

## Deploy

Cloudflare Pages, proyecto `amun-arquitectura` (cuenta `fjeriacastro@gmail.com`). La rama de producción del proyecto es `main` — hay que forzarla explícitamente o el deploy cae en Preview:

```
npx wrangler pages deploy . --project-name=amun-arquitectura --branch=main --commit-dirty=true
```
