#!/usr/bin/env bash
# Clona las skills/repos externos en vendor/ (gitignored) en los commits fijados
# de tools/vendor.lock.json y enlaza las skills a .claude/skills/.
# Idempotente y seguro: no ejecuta instaladores de terceros, sin auto-update,
# nada de curl|sh ni npx sin fijar. Revisa el diff antes de subir un commit.
set -euo pipefail
cd "$(dirname "$0")/.."
mkdir -p vendor .claude/skills

# Plan en un temporal privado (no una ruta fija y predecible en /tmp) y borrado al salir.
plan="$(mktemp "${TMPDIR:-/tmp}/historias-vendor-plan.XXXXXX")"
trap 'rm -f "$plan"' EXIT

python3 - <<'PY' > "$plan"
import json
lock=json.load(open('tools/vendor.lock.json'))
for v in lock['vendor']:
    print("\t".join([v['name'], v['repo'], v['commit'], v.get('skill_path') or '-']))
PY

while IFS=$'\t' read -r name repo commit skill_path; do
  dir="vendor/$name"
  if [ -d "$dir/.git" ]; then
    echo "== $name ya clonado ($(git -C "$dir" rev-parse --short HEAD))"
  else
    echo "== clonando $name desde $repo"
    git clone --filter=blob:none "$repo" "$dir"
  fi
  # Fijar al commit del lockfile (acepta prefijo; git lo resuelve y verificamos)
  git -C "$dir" fetch --quiet origin || true
  full="$(git -C "$dir" rev-parse "${commit}^{commit}")"
  git -C "$dir" checkout --quiet "$full"
  echo "   $name @ $full"
  if [ "$skill_path" != "-" ]; then
    src="$PWD/$dir/$skill_path"
    if [ -e "$src/SKILL.md" ] || [ -f "$src/SKILL.md" ]; then
      ln -sfn "$src" ".claude/skills/$name"
      echo "   skill enlazada: .claude/skills/$name -> $dir/$skill_path"
    else
      echo "   (sin SKILL.md en $dir/$skill_path; no se enlaza)"
    fi
  fi
done < "$plan"

echo "Vendor listo. Recuerda: vendor/ y .claude/skills/ están gitignored; no commitear guías de Lemo ni Clawd."
echo
bash tools/audit-skills.sh
