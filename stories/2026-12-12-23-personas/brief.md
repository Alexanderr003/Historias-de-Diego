# Brief — 23 personas (paradoja del cumpleaños)

- Fecha: 2026-12-12
- Tema: por qué en un grupo de 23 personas ya es más probable que improbable que dos compartan cumpleaños
- Público: general hispanohablante, sin formación matemática; el gancho discute con su intuición
- Red(es) y formato: vertical 1080x1920
- Duración objetivo: 30–45 s · **real: 38 s**
- Gancho (primeros 2 s): «¿Cuántas personas hacen falta para que dos cumplan el mismo día?» sobre 183 siluetas que se desploman a 23, y el remate «No son 183.»
- Idea en una frase: la intuición cuenta personas, pero lo que importa son las parejas, y las parejas crecen al cuadrado.
- Estilo visual: infografía 2D sobre fondo oscuro violeta, acento ámbar, una sola idea por pantalla, rótulos grandes
- Presupuesto de voz: **sin voz en esta prueba**. Los rótulos hacen de narración; el texto en pantalla son 86 palabras
- Pipeline de render: `packages/render-core` (rasterizador propio) + rótulos con `drawtext` de ffmpeg. Sin Chromium, sin Three.js, sin dependencias nuevas
- Audio: **ninguno**. El vídeo es mudo a propósito: no hay música ni voz con derechos documentados todavía (AGENTS.md). Mucha gente ve estos vídeos en silencio, así que funciona sin sonido
- Estado: **render de prueba a petición de Alexander**, para ver qué tal sale. El guion de abajo no está aprobado todavía
- Aprobación de Alexander (tema): **concedida** (2026-12-12, elige la idea 1 de `docs/propuestas-primera-historia.md`)
- Aprobación de Alexander (guion): pendiente
- Aprobación de Alexander (vídeo final y texto exacto por red): pendiente

## Cómo se renderiza

```sh
node stories/2026-12-12-23-personas/src/cumpleanos.mjs   # las cifras, reproducibles
node stories/2026-12-12-23-personas/src/historia.mjs     # el MP4 (unos 17 s)
HISTORIA_T=13.5 node stories/2026-12-12-23-personas/src/historia.mjs   # un frame suelto en PNG
npm run qa -- stories/2026-12-12-23-personas/renders/23-personas.mp4 stories/2026-12-12-23-personas
```
