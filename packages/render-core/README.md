# render-core

Render determinista: la animación es una función pura del tiempo `t` (semilla fija), se generan frames y ffmpeg los codifica a MP4 H.264. `src/smoke.mjs` es la prueba de humo: canvas por software 1080x1920, 6 s, texto con drawtext de ffmpeg.

Three.js headless requiere un navegador (Chromium) que no está instalado en el entorno actual; cuando se añada, las escenas de `packages/three-scenes` se capturarán frame a frame con el mismo principio `seek(t)`.
