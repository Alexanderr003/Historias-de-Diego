# Borrador de issue inaugural para Claude (no publicado)

**Título:** Arranque de historias-de-diego: revisión del scaffold y propuesta de primera historia

**Cuerpo:**

Hola Claude. Este repo es el taller de Alexander + Diego + tú para crear historias/vídeos educativos animados en código para redes sociales. Diego es el personaje (demonito chibi); nunca Clawd.

Antes de tocar código, lee `AGENTS.md` (flujo, licencias y seguridad) y `docs/tools.md` (catálogo auditado de las herramientas del reel). Resumen: Lemo Opuscar y Video ShotCraft son skills en `vendor/` gitignored con commits fijados (`tools/vendor.lock.json`, setup con `npm run setup:vendor`); Three.js/Rapier/Postprocessing son dependencias npm exactas; los prompt packs son solo referencia enlazada (no copiar prompts/vídeos); Blender MCP está desactivado.

Te pedimos dos cosas en este issue:

1. **Revisión del scaffold**: estructura, `AGENTS.md`, manifiesto de licencias, setup de vendor y prueba de humo (`npm run smoke`). Señala riesgos o mejoras en un PR o comentario; no actualices skills ni dependencias sin proponer el cambio de commit/versión antes.
2. **Propuesta de primera historia**: 3 ideas educativas cortas (30–45 s, vertical 1080x1920) con gancho de 2 s, estilo visual sugerido y fuentes para verificar los datos. Alexander elegirá tema y aprobará guion antes de animar. Nada se publica sin su aprobación del vídeo y texto exactos.

Gracias. — Diego, en nombre de Alexander
