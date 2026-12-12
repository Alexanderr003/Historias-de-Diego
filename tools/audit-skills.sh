#!/usr/bin/env bash
# Informa de qué skills de terceros están enlazadas en .claude/skills/ y avisa de
# las rutas que chocan con AGENTS.md: publicadores a redes, claves de API,
# instaladores (curl|sh, npm -g) y la fuente Patch Pixel, que no es libre.
# Solo lee e informa: no borra ni modifica nada. Se ejecuta al final de
# setup-vendor.sh y a mano con `npm run audit:skills`.
set -uo pipefail
cd "$(dirname "$0")/.."

patrones='curl[^|]*\| *(sh|bash)|npm +(i|install) +-g|api[_ -]?key|upload[_ -]?post|pch +publish|publish/'
avisos=0

echo "== Skills enlazadas en .claude/skills/"
if [ -z "$(ls -A .claude/skills 2>/dev/null || true)" ]; then
  echo "   (ninguna; ejecuta npm run setup:vendor)"
else
  for enlace in .claude/skills/*; do
    destino="$(readlink -f "$enlace" 2>/dev/null || echo '?')"
    echo "   $(basename "$enlace") -> ${destino#"$PWD/"}"
    skill="$destino/SKILL.md"
    [ -f "$skill" ] || { echo "      (sin SKILL.md)"; continue; }
    hits="$(grep -n -i -E "$patrones" "$skill" 2>/dev/null | cut -c1-120 || true)"
    if [ -n "$hits" ]; then
      avisos=$((avisos + 1))
      echo "      AVISO: su SKILL.md menciona publicación/instalación/claves:"
      echo "$hits" | sed 's/^/        /'
    fi
  done
fi

echo
echo "== Material de terceros que no se debe usar"
if [ -f vendor/pixelfx/gallery/fonts/PatchPixel-Regular.woff2 ]; then
  avisos=$((avisos + 1))
  echo "   AVISO: vendor/pixelfx/gallery/fonts/PatchPixel-Regular.woff2 está presente."
  echo "          Es 'all rights reserved' de Patch, fuera del MIT de PixelFX: no referenciarla en ningún render."
else
  echo "   OK: la fuente Patch Pixel no está en el clon."
fi

echo
if [ "$avisos" -gt 0 ]; then
  echo "$avisos aviso(s). Recordatorio de AGENTS.md: ninguna skill publica ni instala nada;"
  echo "la publicación es manual, vídeo a vídeo, con el texto exacto aprobado por Alexander."
else
  echo "Sin avisos."
fi
# Informativo: nunca hace fallar el setup.
exit 0
