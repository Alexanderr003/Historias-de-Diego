# three-scenes

Three.js 0.187.0 exacto (los minors rompen API) + stack React 19 / fiber 9.8.2 / Rapier 2.2.0 / Postprocessing 3.2.2 para fase 2 (física y acabado cine). Escenas deterministas: timestep y semilla fijos. El render a MP4 se hará capturando frames en Chromium headless cuando esté disponible; hoy la prueba de humo usa canvas+ffmpeg (`packages/render-core`).
