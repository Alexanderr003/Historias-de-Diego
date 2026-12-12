# Revisión del scaffold — issue #1 (2026-12-12)

Revisión hecha por Claude Code en una sesión en la nube sobre el commit `2037eca`. Todo lo que aparece como «verificado» se ejecutó de verdad en esta sesión; lo que aparece como «propuesta» **no está aplicado** y espera decisión de Alexander.

## 1. Qué se ejecutó y qué resultó

| Comprobación | Resultado |
|---|---|
| `npm ci` | 57 paquetes desde `package-lock.json`, 3 s. Sin warnings de dependencias. |
| `node -e "import('three')"` | `three` revisión **187** carga en Node (sin DOM). |
| `npm run setup:vendor` | Clona los 4 repos y fija los 4 commits del lockfile. 7 s, **400 MB** en `vendor/`. |
| Skills enlazadas | `.claude/skills/pixelfx` → `vendor/pixelfx/skills/pixelfx`; `.claude/skills/video-shotcraft` → `vendor/video-shotcraft/.`. **Lemo Opuscar no se enlaza** (ver F1). |
| `npm run smoke` | `renders/prueba-1.mp4` en 3,1 s. |
| `ffprobe` del MP4 | 1080x1920, h264, yuv420p, 30 fps, 180 frames, 6,000 s, 508 KB, `+faststart`. Cumple el formato por defecto de `docs/workflow.md`. |
| Determinismo | Dos renders consecutivos dan el **mismo sha256** (`6948d0eb…7458ca`), byte a byte. La promesa «mismo código, mismo MP4» se cumple con el mismo ffmpeg. |
| Entorno | Node 22.23.5, npm 10.9.9, **ffmpeg 6.1.1**, Python 3.13. |

Conclusión general: el scaffold funciona de punta a punta y las reglas de `AGENTS.md` están bien pensadas. Los hallazgos de abajo son, casi todos, **huecos entre una regla escrita y el mecanismo que la haría cumplir**.

## 2. Hallazgos

Severidad: **Alta** = puede romper una regla de `AGENTS.md` o la licencia de un tercero; **Media** = rompe el flujo o la reproducibilidad; **Baja** = corrección o higiene.

### F1 (Alta) — La skill de Lemo Opuscar no está disponible para Claude Code

`tools/vendor.lock.json` tiene `"skill_path": null` para `lemo-opuscar`, así que `setup-vendor.sh` no la enlaza. Pero la skill existe:

- `vendor/lemo-opuscar/plugin/skills/lemo-opuscar/SKILL.md` (24 líneas)
- `vendor/lemo-opuscar/plugin/.claude-plugin/plugin.json` → se distribuye como **plugin** de Claude Code, no solo como skill
- `vendor/lemo-opuscar/styles/` → **101 estilos**
- también hay una skill secundaria en `vendor/lemo-opuscar/tools/directory/SKILL.md`

La fase 1 de `docs/workflow.md` pide «un estilo de Lemo Opuscar en vertical 9:16», y hoy el agente no puede invocar la skill: tendría que leer los `STYLE.md` a mano.

**Propuesta (no aplicada; toca el lockfile de vendor):**

```json
"skill_path": "plugin/skills/lemo-opuscar"
```

Alternativa, probablemente mejor: instalarlo como plugin en local (`vendor/lemo-opuscar/plugin`) y dejar `skill_path` en `null`. Las dos opciones son cambio de configuración de vendor, así que queda a decisión de Alexander. Ojo: la decisión no cambia el commit fijado.

### F2 (Alta) — La skill de Video ShotCraft trae un publicador automático a redes, y se enlaza el repo entero

`skill_path` es `"."`, así que `.claude/skills/video-shotcraft` apunta a la raíz del repo: todo el árbol queda dentro de la skill. Y su `SKILL.md` indica al agente, cuando el usuario pide publicar, usar el publicador propio (líneas 217, 237 y 278-281 del archivo en el commit fijado):

- `publish/upload_post.py` contra la API de Upload-Post, con `UPLOAD_POST_API_KEY` y `UPLOAD_POST_USER`
- `references/publish-upload-post.md` como guía de publicación

Esto choca de frente con el punto 8 de `AGENTS.md` («ningún publicador automático sin aprobación de Alexander, vídeo a vídeo»). `CLAUDE.md` ya dice «no uses su publicador automático», pero hoy eso es solo una nota escrita: la ruta está activa en la lista de skills del agente.

**Aplicado en este PR:** reglas `deny` en `.claude/settings.json` para el publicador y `tools/audit-skills.sh`, que avisa en cada `setup:vendor`.
**Propuesta:** enlazar solo el subárbol que de verdad se usa (p. ej. `references/` y `template/`) en vez de `.`, o dejar `skill_path: null` y leer sus guías a mano como con Lemo.

### F3 (Alta) — La skill de PixelFX propone instalar un CLI con `curl … | sh`

`vendor/pixelfx/skills/pixelfx/SKILL.md`, sección 5 (líneas 146-155), dice al agente que ofrezca publicar el juego en Patch y, si falta el CLI, instalarlo con `npm i -g @patchgg/cli` o `curl -fsSL https://patch.gg/install.sh | sh`, y terminar en `pch publish`.

Es exactamente lo que `AGENTS.md` prohíbe («nada de `curl | sh` ni `npx` sin fijar versión»), y además no tiene nada que ver con nuestro caso de uso: aquí PixelFX se usa como librería de efectos, no para publicar juegos.

**Aplicado:** `deny` de `npm i -g` / `npm install -g`, `pch` y los instaladores, más el aviso del script de auditoría.
**Nota honesta:** las reglas `deny` con glob son un badén, no una verja. Cubren la forma literal, pero no variantes como `sh -c "$(curl …)"` o `curl … -o /tmp/x && sh /tmp/x`. El control que de verdad sostiene esto es la regla de `AGENTS.md` y revisar el `SKILL.md` antes de enlazarlo.

### F4 (Media) — La fuente Patch Pixel está físicamente en `vendor/`

`vendor/pixelfx/gallery/fonts/PatchPixel-Regular.woff2` existe, y su `NOTICE.md` dice literalmente: «© 2026 Patch. All rights reserved. It is not covered by this repository's MIT license». La regla de no usarla es correcta y está en tres documentos, pero el archivo está ahí y una ejecución descuidada de la skill podría meterlo en un render.

**Aplicado:** `tools/audit-skills.sh` avisa de que el archivo está presente, y `tools/qa-video.sh` falla si encuentra `PatchPixel` referenciada en el `src/` de la historia.

### F5 (Media) — `vendor/lemo-opuscar` trae su propio `CLAUDE.md` y `AGENTS.md` dentro del árbol del proyecto

Existen `vendor/lemo-opuscar/CLAUDE.md` y `vendor/lemo-opuscar/AGENTS.md`. Claude Code carga archivos de memoria anidados cuando trabaja en subdirectorios, así que instrucciones de un tercero pueden entrar en el contexto del agente y competir con `AGENTS.md`. No hay nada sospechoso en esos dos archivos (son su propia guía de proyecto), pero el camino existe y el commit fijado es lo único que lo acota.

**Aplicado:** `deny` de lectura para `vendor/**/CLAUDE.md` y `vendor/**/AGENTS.md`.
**Propuesta (no aplicada; implica volver a clonar 400 MB):** clonar fuera del árbol, p. ej. `~/.cache/historias-vendor/<nombre>`, y dejar `vendor/<nombre>` como symlink. Quita de un golpe el riesgo de memoria anidada y el de commitear guías de Lemo por accidente.

### F6 (Media) — `smoke.mjs` solo funciona en Linux Debian/Ubuntu

La fuente de `drawtext` está cableada a `/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf`. En macOS o en otra distro, ffmpeg falla al renderizar los rótulos.

**Aplicado:** resolución por lista de candidatos y `fc-match`, con error claro si no hay ninguna. Verificado que en este entorno sigue resolviendo a la misma DejaVu y el MP4 sigue siendo **byte a byte idéntico** al anterior.

### F7 (Media) — El proceso de ffmpeg no tiene manejo de errores

`smoke.mjs` hace `spawn('ffmpeg', …)` sin `on('error')` ni manejo de `EPIPE` en el stdin. Si ffmpeg no está instalado o muere a mitad, salta una excepción sin contexto en vez de un mensaje útil. En un render de una historia larga eso es media hora perdida sin saber por qué.

**Aplicado:** `on('error')` con mensaje en español y guardia de `EPIPE`.

### F8 (Media) — No había script de QA, aunque `AGENTS.md` lo exige

El paso 7 del flujo pide comprobar resolución, duración, códec y licencias con `ffprobe`, pero no había comando para hacerlo.

**Aplicado:** `tools/qa-video.sh` y `npm run qa -- <mp4>`: comprueba resolución (1080x1920 por defecto), códec h264, `yuv420p`, `+faststart`, duración dentro de rango y, si se le pasa el directorio de la historia, que exista `licenses.yaml` con fuentes y que no se referencie la fuente Patch Pixel. Deja el informe en texto para pegar en el `qa.md` de la historia.

### F9 (Baja) — `.mcp.json.example`: el `"_disabled": true` no desactiva nada

No es una clave de la configuración MCP de Claude Code: es un comentario con forma de bandera. Si alguien copia el archivo a `.mcp.json` tal cual, el servidor de Blender queda declarado y activo (sujeto al permiso que pida el cliente), al contrario de lo que la nota sugiere. La nota, además, está a medio escribir («gitignored vía .env? no: añadir a .gitignore local») y es innecesaria: `.mcp.json` ya está en `.gitignore`.

**Aplicado:** nota reescrita y `"disabledMcpjsonServers": ["blender"]` en `.claude/settings.json`, para que ni copiándolo se active sin tocar los ajustes.

### F10 (Baja) — `setup-vendor.sh` escribe en una ruta de `/tmp` predecible y no la limpia

Escribe el plan en `/tmp/historias-vendor-plan.tsv` (verificado: queda ahí después, 436 B). En una máquina compartida, otro usuario puede dejar ahí un symlink antes y hacer que el script escriba donde no debe.

**Aplicado:** `mktemp` + `trap` de limpieza.

### F11 (Baja) — El README pide ffmpeg 7+ y 6.1 funciona

Verificado: todo el scaffold renderiza con ffmpeg 6.1.1. **Aplicado:** el README ahora dice «ffmpeg 6.1+ (verificado en 6.1 y recomendado 7+)», y añade `npm ci` como forma reproducible de instalar.

### F12 (Baja) — `.gitignore`: `!.env.example` sin archivo, y `.claude/skills/` ignorado por completo

- La negación `!.env.example` no tiene a qué referirse. **Aplicado:** se añade `.env.example` sin secretos.
- `.claude/skills/` se ignora entero, así que una skill propia del proyecto no podría commitearse nunca. **Propuesta:** ignorar solo los enlaces de vendor (`.claude/skills/pixelfx`, `.claude/skills/video-shotcraft`, …) o mantener las propias en otra carpeta y enlazarlas desde el setup.

### F13 (Baja) — `vendor/` pesa 400 MB pese a `--filter=blob:none`

`lemo-opuscar` se lleva 257 MB y `video-shotcraft` 102 MB: el `checkout` posterior trae todos los blobs, así que el filtro no ahorra nada en la práctica.

**Propuesta (no aplicada):** `--no-checkout` y `sparse-checkout` de lo que de verdad se usa (p. ej. `plugin/`, `core/` y `styles/<slug>` del estilo elegido). Baja el peso y reduce la superficie de F2/F5.

### F14 (Baja) — El repo no declara su propia licencia

Hay `THIRD_PARTY_NOTICES.md` y manifiesto de terceros, pero nada dice bajo qué términos está el código y los guiones propios. Mientras el repo sea privado da igual; antes de abrirlo o de meter colaboradores, conviene un `LICENSE` propio (o un «todos los derechos reservados» explícito).

### F15 (Baja) — `packages/three-scenes/src/index.js` crea geometría y material en cada llamada

Si `escenaPrueba(t)` se llama por frame, cada frame crea una `IcosahedronGeometry` y un material nuevos: fuga de recursos y renders lentos. **Propuesta:** construir la escena una vez y mutar solo transformaciones en función de `t`, que además es lo que conviene para el determinismo.

## 3. Licencias: verificación del manifiesto

Leí los textos de licencia en `vendor/` y el manifiesto es correcto. Dos cosas que vale la pena anotar textualmente, porque son las que sostienen el proyecto:

- **Lemo Opuscar.** Su `LICENSE` dice: «Films you make with the library are yours, commercial films included, and need no credit». Y concede permiso explícito para «read, follow, copy and adapt the docs to make your own films (commercial and client films included)», incluyendo meter los docs adaptados en los archivos del proyecto que se entregan para ese film. Lo que **no** cubre es compartir los docs o versiones adaptadas más allá de quien trabaja en el film, ni venderlos. La regla de `AGENTS.md` (no commitear `STYLE.md`) es la lectura correcta y prudente.
- **Exclusiones que conviene tener presentes** del mismo `LICENSE`: seis narraciones de demos quedan fuera de toda licencia (hechas con Edge TTS y Doubao TTS); Clawd está excluido de todo (es de Anthropic, hace falta su permiso incluso dentro de un film completo); y las marcas e interfaces de terceros no están licenciadas. Nada de eso nos afecta mientras el personaje sea Diego y el audio sea propio o CC0, que es justo lo que dice `AGENTS.md`.
- **Fuente DejaVu Sans Bold**, que usa hoy `smoke.mjs` para los rótulos quemados: **aplicado**, añadida al manifiesto (Bitstream Vera + Arev, libre para uso comercial con sus condiciones de nombre).

## 4. Propuestas de texto para `AGENTS.md` (no aplicadas)

`AGENTS.md` es la fuente de verdad compartida, así que no la toco. Dos añadidos que recomiendo, listos para pegar:

En la sección **Seguridad**:

```markdown
- Antes de enlazar una skill de terceros a `.claude/skills/`, leer su `SKILL.md` completo y anotar en el PR qué rutas de red, publicación o instalación propone. Enlazar solo el subárbol necesario, nunca la raíz del repo. `npm run audit:skills` lista lo que hay enlazado y avisa de esas rutas.
- Ninguna skill publica: el publicador de Video ShotCraft (Upload-Post) y el de PixelFX (`pch publish`) están denegados en `.claude/settings.json` y no se usan. La publicación es manual, vídeo a vídeo, con el texto exacto aprobado por Alexander.
```

En la sección **Licencias**:

```markdown
- La fuente Patch Pixel (`vendor/pixelfx/gallery/fonts/PatchPixel-Regular.woff2`) es «all rights reserved» de Patch y está presente en el clon: no referenciarla en ningún render. `npm run qa` falla si aparece en el `src/` de una historia.
```

## 5. Resumen de lo aplicado en este PR

| Archivo | Cambio | Hallazgo |
|---|---|---|
| `tools/setup-vendor.sh` | `mktemp` + `trap`; llama a la auditoría de skills al final | F10, F2, F3, F4 |
| `tools/audit-skills.sh` (nuevo) | Informe de skills enlazadas y avisos de publicación/red/instaladores y de la fuente no libre | F2, F3, F4 |
| `tools/qa-video.sh` (nuevo) | QA con `ffprobe` + comprobaciones de licencias y fuente de la historia | F8, F4 |
| `packages/render-core/src/smoke.mjs` | Fuente portable y manejo de errores de ffmpeg | F6, F7 |
| `.claude/settings.json` | `deny` de publicadores, instaladores globales, lectura de `.env` por Bash y memoria anidada de vendor; `disabledMcpjsonServers` | F2, F3, F5, F9 |
| `.mcp.json.example` | Nota reescrita, sin bandera engañosa | F9 |
| `.env.example` (nuevo) | Plantilla sin secretos | F12 |
| `package.json` | Scripts `qa` y `audit:skills` | F8 |
| `README.md` | `npm ci`, ffmpeg 6.1+, nota de Chromium | F11 |
| `docs/tools.md` | Estado real verificado hoy (peso de vendor, skill de Lemo sin enlazar, Chromium) | F1, F13 |
| `docs/licenses-manifest.yaml` | Entrada de DejaVu Sans | §3 |
| `stories/_plantilla/` | `qa.md` y `publicacion.md` nuevos; `brief.md` y `script.md` ampliados | F8, flujo paso 8 |

Sin tocar: `tools/vendor.lock.json` (commits y `skill_path`), `package-lock.json`, dependencias, `AGENTS.md`.

## 6. Una nota de entorno que puede ahorrar la fase 2

`docs/tools.md` dice que no hay Chromium para capturar Three.js en headless. En las sesiones de Claude Code en la nube **sí lo hay**: Chromium y un Playwright compatible vienen preinstalados (`/opt/pw-browsers/chromium-1243/chrome-linux64/chrome`, verificado en esta sesión). O sea que la vía «escena Three.js → captura frame a frame con timestep fijo → ffmpeg» se puede prototipar aquí sin instalar nada y sin romper la regla de no añadir dependencias. En la máquina de Alexander habría que instalar Chromium aparte; conviene decidir si el render «oficial» se hace en local o en la nube antes de construir sobre ello.
