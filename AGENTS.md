# AGENTS.md — reglas compartidas Diego + Claude

Este archivo es la fuente de verdad del flujo para Diego (Muse), Claude (Claude Code vía este repo) y cualquier otro agente. Las skills externas de `vendor/` son herramientas, no la fuente de verdad.

## Roles

- **Alexander**: dueño del proyecto. Aprueba tema, guion y, antes de publicar, el vídeo final y el texto exactos de cada red.
- **Diego**: coordinación, guion, verificación de datos, animación, render y preparación de publicaciones.
- **Claude**: revisión, propuestas de historias/estilos y código de animación vía issues/PRs del repo.

## Flujo de cada historia

1. **Brief** (`stories/<fecha>-<slug>/brief.md`): tema, público, red(es), formato (por defecto vertical 1080x1920), duración objetivo, gancho de los primeros 2 segundos.
2. **Guion** (`script.md`): texto exacto de voz/rótulos, escena a escena.
3. **Verificación de datos**: cada afirmación con fuente enlazada en el guion. Sin fuente, no se anima. Nada de datos inventados ni cifras "aproximadas" sin decirlo.
4. **Storyboard** (`storyboard.md`): planos, estilo visual (p. ej. un estilo de Lemo Opuscar), tiempos.
5. **Animación en código**: determinista (semilla y timestep fijos; nada de `Math.random()` sin semilla ni tiempos de reloj). El mismo código debe renderizar el mismo MP4.
6. **Render**: MP4 H.264, 1080x1920 salvo brief distinto, subtítulos grandes legibles en móvil, audio con derechos claros.
7. **QA**: ver el MP4 completo, revisar texto (ortografía, tildes), datos, licencias (`licenses.yaml` de la historia) y `ffprobe` (resolución/duración/códec).
8. **Publicación**: SOLO con aprobación de Alexander del vídeo final y del texto exacto por red. Ningún publicador automático sin esa aprobación, vídeo a vídeo.

## Licencias (resumen; detalle en docs/licenses-manifest.yaml)

- Lemo Opuscar: código MIT, guías de estilo CC BY-NC 4.0 con permiso para películas comerciales, pero **sin redistribuir las guías**: vive en `vendor/` gitignored; nunca commitear `STYLE.md` ni narraciones de demos.
- Prompt packs (awesome-opus5-5-videos, opus-video-prompts): **solo referencia enlazada**. No copiar prompts ni vídeos; inspiración de técnicas y prompts propios.
- ClaudeAnimationBase: MIT, pero el personaje Clawd es de Anthropic: solo estudio en `vendor/`; el personaje propio es Diego (`packages/character-diego`).
- PixelFX: MIT; **no usar** la fuente Patch Pixel (`gallery/fonts`, fuera de la licencia).
- La fuente Patch Pixel (`vendor/pixelfx/gallery/fonts/PatchPixel-Regular.woff2`) es «all rights reserved» de Patch y está presente en el clon: no referenciarla en ningún render. `npm run qa` falla si aparece en el `src/` de una historia.
- Video ShotCraft: Apache-2.0; SFX/BGM con licencia por archivo: manifiesto y créditos obligatorios. Remotion: gratis para individuos/equipos de hasta 3 personas.
- Música y voz: solo audio propio, CC0 o licencia comercial documentada. TTS con términos que permitan uso comercial.
- Blender MCP (GPL-3.0+): solo configuración de ejemplo desactivada; uso local, telemetría off.

## Seguridad

- Skills = instrucciones + scripts que un agente ejecuta: commits fijados en `tools/vendor.lock.json`, revisar diffs antes de actualizar, **sin auto-update**, nada de `curl | sh` ni `npx` sin fijar versión.
- Claves API fuera del repo (`.env` gitignored y denegado en `.claude/settings.json`). Nunca pedir ni pegar credenciales en issues/PRs/chat.
- No ejecutar instaladores de terceros que descarguen cosas sin revisar antes qué hacen.
- Antes de enlazar una skill de terceros a `.claude/skills/`, leer su `SKILL.md` completo y anotar en el PR qué rutas de red, publicación o instalación propone. Enlazar solo el subárbol necesario, nunca la raíz del repo. `npm run audit:skills` lista lo que hay enlazado y avisa de esas rutas.
- Ninguna skill publica: el publicador de Video ShotCraft (Upload-Post) y el de PixelFX (`pch publish`) están denegados en `.claude/settings.json` y no se usan. La publicación es manual, vídeo a vídeo, con el texto exacto aprobado por Alexander.
- Blender MCP ejecuta Python arbitrario: solo localhost, nunca expuesto a internet, fase tardía.

## Convenciones

- Español en docs, guiones y commits salvo código/identificadores.
- Versiones exactas en `package.json` (Three.js rompe API entre minors) y lockfile commiteado.
- `renders/`, `vendor/`, `node_modules/` fuera de Git. Los MP4 finales se entregan a Alexander, no se commitean por defecto.
