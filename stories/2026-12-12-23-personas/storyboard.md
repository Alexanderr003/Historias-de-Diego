# Storyboard — 23 personas

Cámara fija: en vertical, los movimientos de cámara marean y roban legibilidad. El movimiento está en lo que se dibuja.

| # | Plano | Descripción | Movimiento | Audio |
|---|---|---|---|---|
| 1 | Gancho | 183 siluetas entran escalonadas en 0,5 s; en 1,25–1,92 s las 160 sobrantes se desvanecen y 23 se reagrupan en dos filas, creciendo de 44 a 96 px. Diego asoma abajo a la derecha | Ninguno | — |
| 2 | Calendario | 365 casillas (19×20) aparecen en barrido de 0,85 s; a los 3,85 s se encienden 23 en ámbar | Ninguno | — |
| 3 | Radios | 23 siluetas en círculo de radio 338 px; desde la de arriba salen 22 líneas ámbar en 1,35 s. Contador en el centro, sobre un halo oscuro para que se lea | Ninguno | — |
| 4 | Cuerdas | Las 253 cuerdas se dibujan en 4,85 s en orden barajado con semilla, no en abanico, para que la maraña crezca repartida. Contador a 253 | Ninguno | — |
| 5 | Curva | Ejes, línea discontinua del 50 %, y la curva P(n) trazada en 4,6 s de n=0 a n=60. A los 21,7 s cae la marca en n=23 con su línea de caída | Ninguno | — |
| 6 | Mil clases | Rejilla de 25×40 celdas revelada en barrido de 3,1 s; ámbar las que tienen coincidencia, violeta claro las demás. El violeta es claro a propósito: con el violeta oscuro, el ámbar parecía mucho más de la mitad y contradecía el 50,7 % | Ninguno | — |
| 7 | Cierre | Diego crece un 18 % al entrar y queda flotando; los dos remates arriba y la llamada abajo | Ninguno | — |

## Notas de diseño

- **Zona segura.** Todo lo que hay que leer vive entre y=260 y y=1560: arriba y abajo las apps tapan con su interfaz.
- **Una idea por pantalla.** Nunca hay dos cifras grandes compitiendo.
- **Paleta.** Fondo degradado violeta (#0D0F28 → #2F1A54), siluetas violeta medio, acento ámbar (#FFB347), cuerdas cian (#88D6FF). El ámbar marca siempre «esto es lo importante ahora».
- **Diego es provisional.** Dibujado en código en `packages/render-core/src/lienzo.mjs` como marcador de posición, pendiente del diseño que apruebe Alexander.
