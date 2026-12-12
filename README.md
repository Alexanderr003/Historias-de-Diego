# Historias de Diego

Historias y vídeos educativos animados **en código** para redes sociales, creados por Alexander junto a Diego (Muse) y Claude (a través de este repo).

La idea: en vez de generar vídeo con un modelo de difusión, la IA escribe el código de la animación (Three.js, canvas, Remotion, Manim…) y se renderiza frame a frame a MP4. Texto exacto, datos verificables, reproducible y editable.

## Personaje

**Diego**, el demonito chibi, es la mascota y presentador. Nunca se usa a Clawd (mascota de Anthropic) ni personajes de terceros como protagonista.

## Estado

Scaffold inicial (2026-12-12): estructura, catálogo de herramientas auditado, dependencias npm fijadas, `vendor/` local (fuera de Git) y prueba de humo MP4 vertical. Aún no hay ninguna historia publicada.

## Cómo empezar

```sh
npm install            # dependencias exactas + lockfile
npm run setup:vendor   # clona skills externas en vendor/ (commits fijados, sin auto-update)
npm run smoke          # renderiza renders/prueba-1.mp4 (1080x1920, 6 s)
```

Requisitos: Node 20+, ffmpeg 7+, Python 3.11+ (solo para librosa/Manim en fases posteriores), git.

## Reglas de oro

1. Nada se publica en ninguna red sin aprobación de Alexander del **vídeo final y el texto exactos**.
2. Todo dato de una historia se verifica con fuentes antes de animarlo.
3. Licencias registradas en `docs/licenses-manifest.yaml` y en el `licenses.yaml` de cada historia.
4. `vendor/`, `node_modules/`, `renders/` y `.env` nunca entran en Git.

Ver `AGENTS.md` (reglas compartidas), `docs/workflow.md` (flujo) y `docs/tools.md` (catálogo de herramientas).
