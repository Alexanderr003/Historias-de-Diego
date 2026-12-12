# CLAUDE.md

Lee primero `AGENTS.md`: ahí están las reglas compartidas (flujo, licencias, seguridad, aprobación de Alexander antes de publicar). Este archivo solo añade notas para Claude Code.

## Notas Claude Code

- Las skills externas se instalan en local con `npm run setup:vendor`, que clona `vendor/` en los commits fijados de `tools/vendor.lock.json` y enlaza las skills a `.claude/skills/`. Sin auto-update: si una skill pide actualizarse, propón el cambio de commit en un PR y espera revisión.
- Lemo Opuscar: usa sus guías de estilo desde `vendor/lemo-opuscar` para hacer películas; no copies `STYLE.md` ni demos al repo (licencia CC BY-NC sin redistribución).
- Video ShotCraft: skill en `vendor/video-shotcraft`; orientada a promos Remotion 16:9, hay que adaptar a vertical educativo. No uses su publicador automático ni los sponsors de APIs del README.
- PixelFX: librería MIT + skill; no uses la fuente Patch Pixel.
- Blender MCP está desactivado (`.mcp.json.example`): no lo actives sin aprobación de Alexander y con Blender instalado en local.
- Trabaja por issues/PRs: propón la historia (brief + guion con fuentes) antes de animar.
