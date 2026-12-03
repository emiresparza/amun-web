# Amun Arquitectura — Web (Maqueta 01)

Sitio estático del cliente Amun Arquitectura (vía Emir), reemplaza la versión anterior en producción.

**Producción:** https://amun-arquitectura.pages.dev

## Estructura

- `index.html` — página completa, autocontenida (imágenes y fuentes embebidas en base64, sin dependencias externas).
- `assets/` — material fuente original (imágenes, logos, fuentes) sin referenciar por `index.html`; queda como respaldo para futuras ediciones, no se sirve en producción.

## Deploy

Cloudflare Pages, proyecto `amun-arquitectura`. **No está conectado a GitHub:** fusionar un PR no publica nada; se despliega a mano desde local, siempre con el script:

```
./deploy.sh            # producción (rama main)
./deploy.sh pr-algo    # vista previa en pr-algo.amun-arquitectura.pages.dev
```

El script sube solo lo versionado en git (último commit), sin `.md`, `tools/` ni `_backup_previo/`. No usar `wrangler pages deploy .`: publica la carpeta completa, incluidas notas internas y respaldos.
