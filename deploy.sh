#!/usr/bin/env bash
# Despliega en Cloudflare Pages solo los archivos versionados en git (sin _backup_previo,
# sin notas internas .md, sin tools/ ni .env.example). Uso: ./deploy.sh            -> producción (main)
#                                          ./deploy.sh <rama>     -> vista previa <rama>.amun-arquitectura.pages.dev
set -euo pipefail
cd "$(dirname "$0")"

if [ -n "$(git status --porcelain --untracked-files=no)" ]; then
  echo "Hay cambios sin commit: haz commit antes de desplegar (se despliega HEAD)." >&2
  exit 1
fi

OUT="$(mktemp -d)"
trap 'rm -rf "$OUT"' EXIT

git archive HEAD | tar -x -C "$OUT"
find "$OUT" -name '*.md' -delete
rm -rf "$OUT/tools" "$OUT/deploy.sh" "$OUT/.gitignore" "$OUT/.env.example"

npx wrangler pages deploy "$OUT" \
  --project-name=amun-arquitectura \
  --branch="${1:-main}" \
  --commit-hash="$(git rev-parse --short HEAD)" \
  --commit-message="$(git log -1 --format=%s)"
