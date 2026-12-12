# Flujo de trabajo

## Fases del proyecto

- **Fase 0 — Gobierno**: repo privado, `AGENTS.md`, manifiesto de licencias, `vendor.lock.json`, setup con commits fijados. (Este scaffold.)
- **Fase 1 — MVP**: `three` fijado, `packages/render-core` determinista, un estilo de Lemo Opuscar en vertical 9:16, PixelFX si el estilo lo pide, plantilla de historia con guion, voz con derechos y subtítulos. Objetivo: una historia educativa de 30–45 s publicable.
- **Fase 2 — Pulido y ritmo**: stack React-3D (fiber v9 + Rapier + Postprocessing) para física/acabado cine; Video ShotCraft + Remotion para promos; librosa para beat-sync con música licenciada.
- **Fase 3 — Personaje y ciencia**: `packages/character-diego` (cartoon propio, sin Clawd); Manim (Community o GL, uno solo) para mates/ciencia.
- **Fase 4 — CGI opcional**: Blender + MCP for Blender en local, telemetría off, assets con licencia registrada. Nunca en el camino crítico de publicación.

## Flujo de una historia

brief → guion → verificación de datos (fuentes) → storyboard → animación determinista → render MP4 → QA (vídeo completo + ffprobe + licencias) → aprobación de Alexander (vídeo + texto exactos) → publicación manual o asistida por red.

Plantilla en `stories/_plantilla/`. Cada historia vive en `stories/<fecha>-<slug>/` con `brief.md`, `script.md`, `storyboard.md`, `licenses.yaml`, `src/` y `renders/` (gitignored).

## Formatos por red (por defecto)

- Vertical 1080x1920 (Reels/TikTok/Shorts), subtítulos quemados grandes, gancho en 2 s, duración 30–60 s.
- Variantes 1080x1350 o 16:9 solo si el brief lo pide.
