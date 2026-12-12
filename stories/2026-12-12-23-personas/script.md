# Guion — 23 personas (paradoja del cumpleaños)

Texto exacto de los rótulos, escena a escena. **Sin voz en esta versión**: los rótulos son la narración.
Cada dato con su fuente. Nada en pantalla que no salga de la columna de la derecha.

| # | Tiempo | Visual | Voz / rótulo | Fuente del dato |
|---|---|---|---|---|
| 1 | 0–2,3 s | 183 siluetas llenan la pantalla y se desploman a 23 | «¿Cuántas personas hacen falta para que dos cumplan el mismo día?» / «No son 183.» | 183 = la intuición de «la mitad de 365». No es un dato, es el error que el vídeo corrige; por eso aparece como pregunta, no como afirmación |
| 2 | 2,3–5,0 s | Rejilla de 365 casillas; 23 se encienden | «365 días.» / «Un grupo de 23 parece poquísimo.» | 365 días del año común (se excluye el 29 de febrero, ver supuestos) |
| 3 | 5,0–8,7 s | Círculo de 23 personas; una se compara con las otras 22 | «No te comparas tú con los demás.» / contador hasta «22 comparaciones» | 23 − 1 = 22. `src/cumpleanos.mjs` |
| 4 | 8,7–16,0 s | Se dibujan las 253 cuerdas entre todas las parejas | «Se comparan TODAS las parejas.» / «23 personas, 253 parejas.» | C(23,2) = 253. `parejas(23)` en `src/cumpleanos.mjs` |
| 5 | 16,0–21,5 s | Curva de probabilidad creciendo de 0 a 60 personas | «Cada pareja es una oportunidad de coincidir.» | P(n) = 1 − ∏(365−k)/365, k = 0..n−1. `probabilidad(n)` en `src/cumpleanos.mjs`; referencia: [MathWorld, Birthday Problem](https://mathworld.wolfram.com/BirthdayProblem.html) |
| 6 | 21,5–27,2 s | Marca sobre la curva en n = 23, línea del 50 % | «Con 23 personas: 50,7 %» / «Más probable que improbable.» | P(23) = 50,7297 % → se redondea a 50,7 %. 23 es el primer n con P ≥ 50 %. `src/cumpleanos.mjs` |
| 7 | 27,2–34,3 s | 1.000 celdas, una por clase de 23; se encienden las que tienen cumpleaños repetido | «1.000 clases de 23.» / contador hasta «538 con dos cumpleaños iguales» / «La teoría decía 50,7 %.» | Simulación propia, 1.000 clases de 23, semilla 20261212, en `src/cumpleanos.mjs`. Resultado: 538 de 1.000 = 53,8 % |
| 8 | 34,3–38,0 s | Diego y los dos remates | «41 personas → 90 %» / «57 personas → 99 %» / «Cuenta tu grupo.» | P(41) = 90,3152 % y P(57) = 99,0122 %; son los primeros n que superan el 90 % y el 99 %. `src/cumpleanos.mjs` |

## Supuestos y redondeos

Lo que el vídeo asume y hay que decir en pantalla si alguien pregunta:

- **365 días equiprobables y sin 29 de febrero.** Es el modelo estándar del problema. En la realidad los nacimientos no se reparten igual por el año; eso no baja la probabilidad de coincidencia, pero el vídeo no lo afirma porque no se ha verificado con una fuente (ver «datos sin fuente»).
- **Redondeos:** 50,7 % (de 50,7297), 90 % (de 90,3152), 99 % (de 99,0122), 53,8 % (de 538/1000). Mismo redondeo en rótulo y en descripción.
- **La simulación es una muestra, no una demostración.** Da 538 de 1.000 (53,8 %) frente a los 507,3 esperados: está a 1,9 desviaciones típicas (sd = 15,8), variación normal del muestreo. La semilla 20261212 es la fecha del proyecto, fijada **antes** de ver ningún resultado y la misma que usa la prueba de humo del repo: no se ha elegido por el número que daba. El vídeo enseña la cifra real y la compara con la teoría, no al revés.

## Datos sin fuente todavía

- «Y en la realidad es incluso un poco más probable, porque los nacimientos no se reparten igual por el año.» Queda **fuera** del vídeo hasta tener la fuente del resultado matemático y datos de natalidad por día del público al que apunte. El resto de la historia no depende de esto.

## Verificación

Todas las cifras salen de un script del repo, no de una búsqueda:

```sh
node stories/2026-12-12-23-personas/src/cumpleanos.mjs
```
