# QA — 23 personas

Render de **prueba** pedido por Alexander para ver qué tal sale. No está aprobado para publicar.

## Técnico

```
== Vídeo: stories/2026-12-12-23-personas/renders/23-personas.mp4
   1080x1920 · h264/yuv420p · 30/1 fps · 38.000000s · 1140 frames · 2.5M
   ffmpeg: ffmpeg version 6.1.1-3ubuntu5 Copyright (c) 2000-2023 the FFmpeg developers

== Formato
  OK      resolución 1080x1920
  OK      códec h264
  OK      pix_fmt yuv420p (compatible con móviles)
  OK      duración 38.000000s dentro de 25-60s
  OK      +faststart (moov antes de mdat: arranca sin descargar todo)
  AVISO   sin pista de audio

== Historia: stories/2026-12-12-23-personas
  OK      brief.md presente
  OK      script.md presente
  OK      storyboard.md presente
  OK      licenses.yaml presente
  OK      las 8 filas del guion tienen celda de fuente
  OK      licenses.yaml con fuentes_datos
  OK      sin referencias a la fuente Patch Pixel
  AVISO   sin publicacion.md: hace falta antes de pedir aprobación de publicación

QA técnico superado. Falta lo que no automatiza nada: ver el MP4 completo, revisar ortografía
y tildes de los rótulos, y la aprobación de Alexander del vídeo y del texto exactos.
```

- Versión de ffmpeg usada en el render: ffmpeg version 6.1.1-3ubuntu5
- sha256 del MP4: `33d6719d27962d31e0101edaa460b71786c442de00df7cd53ab659932570a733`
- Tamaño: 2.5M · 1140 frames · 38,000 s exactos
- Tiempo de render: ~17 s
- Render reproducible: **sí**, dos ejecuciones seguidas dan el mismo sha256, byte a byte

> El determinismo byte a byte se cumple con el **mismo** ffmpeg/x264. Entre máquinas
> distintas puede cambiar el archivo sin que cambie la animación: ahí compara hashes de
> frames (`ffmpeg -i … -f framemd5 -`), no del MP4.

## Revisado a mano

- [x] Vistos los 1.140 frames en hoja de contacto (uno cada 1,5 s) más nueve frames sueltos a tamaño completo, uno por escena y por transición
- [x] Rótulos legibles a tamaño móvil: el cuerpo más pequeño es de 34 px (etiquetas de los ejes); el texto narrativo va a 58–64 px
- [x] Ortografía y tildes de los 21 rótulos: «¿Cuántas», «día», «poquísimo», «demás», «Más», «teoría», «cumpleaños» correctos
- [x] Cada dato de pantalla coincide con su fila del `script.md` y con la salida de `cumpleanos.mjs`
- [x] `licenses.yaml` completo; no hay un solo asset de terceros en el frame
- [x] Ni Clawd ni la fuente Patch Pixel
- [x] Funciona sin sonido: el vídeo es mudo y los rótulos hacen de narración
- [x] Zona segura: todo lo legible entre y=260 y y=1560, fuera de donde las apps ponen su interfaz
- [x] El frame 0 ya lleva el gancho al 100 % (varias plataformas lo usan de portada)

## Lo que se corrigió durante el QA

1. En el colapso del gancho, las siluetas se cruzaban a mitad de vuelo y se amontonaban de dos en dos: parecían 11 en vez de 23. Los destinos se asignan ahora por orden espacial.
2. El contador central no se leía sobre la maraña de cuerdas: lleva un halo oscuro degradado.
3. El rótulo «50 %» estaba a 230 px de su propia línea discontinua, y «60 personas» se salía por el borde derecho.
4. **En la rejilla de 1.000 clases, el ámbar sobre violeta oscuro hacía parecer que se encendían muchas más de la mitad**, lo que contradecía el 50,7 % que el vídeo acababa de contar. Las celdas apagadas se aclararon hasta que la proporción se lee bien.
5. El primer frame salía vacío y los rótulos entraban 0,15 s tarde.

## Pendiente

- **Sin audio.** A propósito: todavía no hay música ni voz con derechos documentados (AGENTS.md). Si lleva voz, hay que elegir TTS con términos de uso comercial y volver a pasar QA.
- **Sin `publicacion.md`.** No se redacta el texto de cada red hasta que Alexander apruebe el vídeo; el QA avisa de que falta, y así debe ser.
- **Diego es provisional**: dibujo de trabajo en código, pendiente de su diseño definitivo.

## Aprobaciones

- Tema aprobado por Alexander: **sí** (2026-12-12)
- Guion aprobado por Alexander: **pendiente**
- Vídeo final aprobado por Alexander: **pendiente**
- Texto exacto por red aprobado por Alexander: **pendiente**

Sin las dos últimas, no se publica en ninguna red.
