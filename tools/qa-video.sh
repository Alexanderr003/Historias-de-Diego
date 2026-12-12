#!/usr/bin/env bash
# QA del paso 7 de AGENTS.md: comprueba con ffprobe que el MP4 cumple el formato
# y, si se le pasa el directorio de la historia, que las licencias y las fuentes
# estén registradas y que no se use material no libre.
#
#   npm run qa -- renders/prueba-1.mp4
#   npm run qa -- stories/2026-12-20-slug/renders/final.mp4 stories/2026-12-20-slug
#
# Variables: QA_W, QA_H (por defecto 1080x1920), QA_MIN_S, QA_MAX_S (por defecto 25 y 60).
set -uo pipefail

mp4="${1:-}"
historia="${2:-}"
if [ -z "$mp4" ]; then
  echo "Uso: npm run qa -- <archivo.mp4> [directorio-de-la-historia]" >&2
  exit 2
fi
[ -f "$mp4" ] || { echo "FALLO: no existe $mp4" >&2; exit 1; }
command -v ffprobe >/dev/null || { echo "FALLO: ffprobe no está instalado" >&2; exit 1; }

W="${QA_W:-1080}"; H="${QA_H:-1920}"
MIN="${QA_MIN_S:-25}"; MAX="${QA_MAX_S:-60}"
fallos=0
ok()    { echo "  OK      $*"; }
fallo() { echo "  FALLO   $*"; fallos=$((fallos + 1)); }
aviso() { echo "  AVISO   $*"; }

v() { ffprobe -v error -select_streams v:0 -show_entries "stream=$1" -of csv=p=0:nk=1 "$mp4" | head -1; }
dur="$(ffprobe -v error -show_entries format=duration -of csv=p=0:nk=1 "$mp4" | head -1)"
w="$(v width)"; h="$(v height)"; codec="$(v codec_name)"; pix="$(v pix_fmt)"; fps="$(v r_frame_rate)"
frames="$(ffprobe -v error -select_streams v:0 -count_packets -show_entries stream=nb_read_packets -of csv=p=0:nk=1 "$mp4" | head -1)"
audio="$(ffprobe -v error -select_streams a:0 -show_entries stream=codec_name -of csv=p=0:nk=1 "$mp4" | head -1)"

echo "== Vídeo: $mp4"
echo "   ${w}x${h} · $codec/$pix · $fps fps · ${dur}s · ${frames} frames · $(du -h "$mp4" | cut -f1)"
echo "   ffmpeg: $(ffmpeg -version 2>/dev/null | head -1)"
echo
echo "== Formato"
[ "$w" = "$W" ] && [ "$h" = "$H" ] && ok "resolución ${W}x${H}" || fallo "resolución ${w}x${h}, se esperaba ${W}x${H} (ajusta QA_W/QA_H si el brief dice otra cosa)"
[ "$codec" = "h264" ] && ok "códec h264" || fallo "códec $codec, se esperaba h264"
[ "$pix" = "yuv420p" ] && ok "pix_fmt yuv420p (compatible con móviles)" || fallo "pix_fmt $pix, se esperaba yuv420p"
awk -v d="$dur" -v a="$MIN" -v b="$MAX" 'BEGIN{exit !(d>=a && d<=b)}' \
  && ok "duración ${dur}s dentro de ${MIN}-${MAX}s" || fallo "duración ${dur}s fuera de ${MIN}-${MAX}s"
pos_moov="$(grep -abo -m1 moov "$mp4" 2>/dev/null | cut -d: -f1)"
pos_mdat="$(grep -abo -m1 mdat "$mp4" 2>/dev/null | cut -d: -f1)"
if [ -n "${pos_moov:-}" ] && [ -n "${pos_mdat:-}" ]; then
  [ "$pos_moov" -lt "$pos_mdat" ] && ok "+faststart (moov antes de mdat: arranca sin descargar todo)" \
    || fallo "sin +faststart (moov después de mdat): en redes tarda en empezar"
else
  aviso "no se pudo localizar moov/mdat para comprobar +faststart"
fi
[ -n "$audio" ] && ok "pista de audio: $audio (su licencia va en licenses.yaml)" || aviso "sin pista de audio"

if [ -n "$historia" ]; then
  echo
  echo "== Historia: $historia"
  [ -d "$historia" ] || { echo "FALLO: no existe el directorio $historia" >&2; exit 1; }
  for f in brief.md script.md storyboard.md licenses.yaml; do
    [ -f "$historia/$f" ] && ok "$f presente" || fallo "falta $historia/$f"
  done
  if [ -f "$historia/script.md" ]; then
    filas="$(grep -c '^| *[0-9]' "$historia/script.md" || true)"
    sinfuente="$(grep '^| *[0-9]' "$historia/script.md" | awk -F'|' '{gsub(/ /,"",$(NF-1)); if ($(NF-1)=="") c++} END{print c+0}')"
    [ "${sinfuente:-0}" = "0" ] && ok "las $filas filas del guion tienen celda de fuente" \
      || fallo "$sinfuente de $filas filas del guion sin fuente (AGENTS.md paso 3: sin fuente no se anima)"
  fi
  if [ -f "$historia/licenses.yaml" ]; then
    grep -qE '^fuentes_datos: *\[\] *$' "$historia/licenses.yaml" \
      && fallo "licenses.yaml tiene fuentes_datos vacío" || ok "licenses.yaml con fuentes_datos"
  fi
  if grep -rqi 'patchpixel' "$historia" 2>/dev/null; then
    fallo "se referencia la fuente Patch Pixel (no es libre: © Patch, all rights reserved)"
  else
    ok "sin referencias a la fuente Patch Pixel"
  fi
  [ -f "$historia/publicacion.md" ] && ok "publicacion.md presente (texto exacto por red)" \
    || aviso "sin publicacion.md: hace falta antes de pedir aprobación de publicación"
fi

echo
if [ "$fallos" -gt 0 ]; then
  echo "QA: $fallos fallo(s). No se publica nada hasta resolverlos y con la aprobación de Alexander."
  exit 1
fi
echo "QA técnico superado. Falta lo que no automatiza nada: ver el MP4 completo, revisar ortografía"
echo "y tildes de los rótulos, y la aprobación de Alexander del vídeo y del texto exactos."
