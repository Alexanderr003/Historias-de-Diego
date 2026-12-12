# QA — <título>

Paso 7 de AGENTS.md. Rellenar con la salida real, no de memoria.

## Técnico

```
(pegar aquí la salida de: npm run qa -- <ruta al mp4> <directorio de la historia>)
```

- Versión de ffmpeg usada en el render:
- sha256 del MP4:
- Render reproducible: dos ejecuciones seguidas dan el mismo sha256 (sí/no)

> El determinismo byte a byte se cumple con el **mismo** ffmpeg/x264. Entre máquinas
> distintas puede cambiar el archivo sin que cambie la animación: ahí compara hashes de
> frames (`ffmpeg -i … -f framemd5 -`), no del MP4.

## A mano (no lo automatiza nada)

- [ ] Visto el MP4 completo, de principio a fin, en vertical y en un móvil
- [ ] Subtítulos legibles a tamaño móvil, sin cortes ni solapes
- [ ] Ortografía y tildes de todos los rótulos
- [ ] Cada dato del vídeo coincide con su fuente del `script.md`
- [ ] `licenses.yaml` completo: assets, audio y fuentes de datos
- [ ] Ningún material de terceros no licenciado (ni Clawd, ni la fuente Patch Pixel)
- [ ] El primer segundo funciona sin sonido (mucha gente lo verá en silencio)

## Aprobaciones

- Vídeo final aprobado por Alexander: pendiente
- Texto exacto por red aprobado por Alexander: pendiente

Sin las dos, no se publica en ninguna red.
