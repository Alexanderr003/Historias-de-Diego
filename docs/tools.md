# Catálogo de herramientas (reel + extra)

Las 10 del reel de Prompteafacil (11 repos: los prompts vienen en dos) más Manim, extra sugerido por Diego. Auditoría de licencias/instalación: 2026-12-12.

| # | Herramienta | Qué es realmente | Fase | Estado en este repo |
|---|---|---|---|---|
| 1 | Lemo Opuscar (lemomo-ai/lemo-opuscar) | Skill/plugin Claude Code, 99 estilos de film en código | 1 | `vendor/` gitignored vía setup; guías no redistribuibles |
| 2 | Three.js (mrdoob/three.js) | Librería npm de 3D WebGL | 1 | Dependencia exacta instalada |
| 3 | PixelFX (patch-gg/pixelfx) | Librería JS de 244 efectos pixel art + skill | 1 | Commit fijado; sin fuente Patch Pixel |
| 4 | MCP for Blender (ahujasid/mcp-for-blender) | Integración MCP con Blender (app externa) | 4 | Solo `.mcp.json.example` desactivado; Blender no instalado |
| 5 | Prompt packs (yihui-dev/awesome-opus5-5-videos, joeseesun/opus-video-prompts) | Colecciones de prompts de terceros | — | Solo referencia enlazada, no copiar |
| 6 | Claude Animation Base (JohnHeibel/ClaudeAnimationBase) | Starter kit cartoon p5.js con Clawd | 3 | Estudio en `vendor/`; personaje propio Diego |
| 7 | React Three Rapier (pmndrs/react-three-rapier) | Física Rapier para React Three Fiber | 2 | Dependencia exacta instalada |
| 8 | React Postprocessing (pmndrs/react-postprocessing) | Bloom/DoF/grano/glitch para R3F | 2 | Dependencia exacta instalada |
| 9 | librosa (librosa/librosa) | Librería Python de análisis de audio/beats | 2 | Documentada, no instalada (entorno Python pesado) |
| 10 | Video ShotCraft (Vincentwei1021/video-shotcraft) | Skill de promos Remotion, 124 planos | 2 | `vendor/` gitignored vía setup |
| extra | Manim (3b1b/manim) | Motor Python de animación explicativa (3Blue1Brown) | 3 | Documentado, no instalado; evaluar Manim Community |

Notas:
- Solo Lemo Opuscar y Video ShotCraft son skills de verdad (PixelFX trae una secundaria). El resto: librerías, starter kit, integración MCP y referencias.
- Remotion (para ShotCraft) tiene licencia propia: gratis para individuos y equipos de hasta 3 personas. No se instaló en el scaffold para no inflar el repo; se añade en `packages/remotion-promos` cuando haya una promo real.
- librosa no se instaló: arrastra numpy/scipy/numba/scikit-learn; se instala con `uv` y lockfile en fase 2 cuando haya música con derechos claros.

## Estado real del scaffold (2026-12-12)

- Instalado y verificado: dependencias npm exactas (three 0.187.0, react/react-dom 19.3.1, @react-three/fiber 9.8.2, @react-three/rapier 2.2.0, @react-three/postprocessing 3.2.2, vite 8.4.2, @types/three 0.187.0) con `package-lock.json`; `three` carga en Node.
- `vendor/` clonado y limpio en commit fijado (completado 2026-12-12 con `npm run setup:vendor`): lemo-opuscar `439b98af08b04400f8fd8a8dd19cd773c0c96532`, pixelfx `5294518ce7c72e48b6100a744596e0acf57f2826` (skill enlazada en `.claude/skills/pixelfx`), video-shotcraft `24243efc76d8b73f5d21345f3bd077eb68ad7777` (skill enlazada en `.claude/skills/video-shotcraft`) y ClaudeAnimationBase `0ac8bf2b31942376cb6b8c4074715595d512acd2` (solo estudio).
- No instalado a propósito: Remotion (peso/Chromium, fase 2), librosa (entorno científico pesado, fase 2), Manim (extra fase 3), Blender/Blender MCP (fase 4).
- Prueba de humo: `renders/prueba-1.mp4` 1080x1920, 6,0 s, 30 fps, H.264 (canvas por software + ffmpeg).

## Revisión del scaffold (2026-12-12, sesión en la nube)

Detalle y propuestas en `docs/revision-scaffold-2026-12-12.md`. Lo que cambia respecto a lo anotado arriba:

- **Verificado de punta a punta**: `npm ci` (57 paquetes), `three` 187 carga en Node, los 4 commits de vendor se fijan, `npm run smoke` da 1080x1920 / 180 frames / 6,000 s / h264 yuv420p en 3 s, y dos renders seguidos son **byte a byte idénticos** (mismo sha256) con el mismo ffmpeg.
- **Entorno probado**: Node 22.23.5, npm 10.9.9, **ffmpeg 6.1.1** (el README pedía 7+ sin necesitarlo), Python 3.13.
- **La skill de Lemo Opuscar se enlaza desde el lockfile** (decisión de Alexander, 2026-12-12): `skill_path` es `plugin/skills/lemo-opuscar` en `tools/vendor.lock.json`, con el commit fijado y sin plugin de marketplace ni auto-update; `npm run setup:vendor` la enlaza en `.claude/skills/lemo-opuscar`.
- **Chromium sí está disponible** en sesiones de Claude Code en la nube (`/opt/pw-browsers/`), con Playwright compatible: la captura headless de Three.js se puede prototipar sin instalar nada.
- **`vendor/` pesa 400 MB** (lemo-opuscar 257 MB, video-shotcraft 102 MB): `--filter=blob:none` no ahorra nada porque el checkout trae todos los blobs. Propuesta de `sparse-checkout` en la revisión.
- **Las dos skills enlazadas proponen rutas que AGENTS.md prohíbe** (publicador de Upload-Post en ShotCraft, `curl | sh` + `pch publish` en PixelFX). Denegadas en `.claude/settings.json` y vigiladas por `npm run audit:skills`, que corre al final de `setup:vendor`.
