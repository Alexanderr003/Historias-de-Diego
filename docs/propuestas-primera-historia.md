# Tres propuestas de primera historia — issue #1

Para que Alexander elija **una**. Ninguna está guionizada todavía: el guion completo con fuentes línea a línea va después de que elija tema, y se anima solo cuando él apruebe ese guion (`AGENTS.md`, pasos 2-3).

Las tres cumplen el formato por defecto: **vertical 1080x1920, 30-45 s, gancho en los 2 primeros segundos, subtítulos quemados grandes**. Las tres están elegidas con dos criterios añadidos:

1. **Que el dato sea verificable y no envejezca.** Nada de cifras de actualidad que haya que revisar cada mes.
2. **Que el código sea la forma natural de contarlo.** Una curva que crece, un volumen que se compara, un número enorme que se vuelve tangible: cosas que una animación en código hace mejor que un vídeo generado.

Al final de cada una: lo que hay que verificar **antes** de guionizar, para no arrastrar ningún dato sin fuente.

---

## Idea 1 — «23 personas» (la paradoja del cumpleaños)

**Duración objetivo:** 38 s · **Dificultad de producción:** baja · **Se puede renderizar hoy mismo**

### Gancho (0-2 s)
Pantalla llena de siluetas. Rótulo enorme:

> **¿Cuántas personas hacen falta para que dos cumplan el mismo día?**

y, cortando: **«No son 183.»** Las siluetas se desploman de 183 a 23.

### Estructura

| Tiempo | Qué pasa | Idea |
|---|---|---|
| 0-2 s | 183 siluetas → 23 | Gancho: la intuición falla |
| 2-8 s | Un calendario de 365 casillas; una silueta se compara con todas | La trampa: crees que te comparas tú con los demás |
| 8-16 s | Se dibujan las 253 parejas entre 23 personas | El truco: lo que cuenta son **parejas**, y crecen al cuadrado |
| 16-27 s | Curva de probabilidad subiendo con el número de personas, marca en 23 | **50,7 %**: más probable que improbable |
| 27-34 s | 60 aulas de 23 personas, simuladas con semilla fija; ~la mitad se iluminan | El dato, visto en pequeño |
| 34-38 s | Dos cifras y cierre | **41 personas → 90 %. 57 → 99 %.** «Cuenta tu grupo» |

Presupuesto de voz: ~100-110 palabras. Diego aparece como presentador en el gancho y en el cierre; el centro es la animación.

### Estilo visual
Infografía limpia sobre fondo oscuro: una sola curva luminosa, tipografía grande, paleta propia de Diego (ámbar y violeta, la del render de humo). Nada de 3D. De los 101 estilos de Lemo Opuscar, la familia a mirar es la de **data storytelling / dataviz** (leyendo su `STYLE.md` desde `vendor/`, sin copiarlo al repo). Opcional: una pizca de PixelFX en el momento en que dos cumpleaños coinciden, si no rompe la legibilidad del rótulo.

### Pipeline
`packages/render-core` tal como está: curva, parejas y aulas son funciones puras de `t` y el PRNG con semilla ya existe en `smoke.mjs`. **No necesita Chromium ni Three.js**, así que es la única de las tres que se puede tener en MP4 el mismo día que se apruebe el guion.

### Fuentes
- **El cálculo es la fuente.** `P(n) = 1 − ∏(365−k)/365`. Va en el repo como script determinista, de modo que cualquiera reproduce la cifra. Valores calculados y verificados en esta sesión: n=23 → **50,7297 %**; n=41 → **90,32 %** (primer n que pasa del 90 %); n=57 → **99,0122 %**; n=70 → **99,916 %**. Parejas: C(23,2) = **253**; C(183,2) = 16.653.
- Referencia para citar en el guion: Wolfram MathWorld, «Birthday Problem» — https://mathworld.wolfram.com/BirthdayProblem.html
- Supuestos que hay que decir en pantalla: 365 días equiprobables y sin 29 de febrero.

### A verificar antes de guionizar
- Si queremos añadir «y en la realidad la probabilidad es incluso un poco mayor, porque los nacimientos no se reparten igual por el año», hay que respaldarlo con la fuente del resultado matemático (la desviación de la uniformidad solo puede aumentar la probabilidad de coincidencia) **y** con datos de natalidad por día de España o Latinoamérica según el público. Si no se encuentra fuente sólida, ese remate se cae; el resto de la historia no depende de él.

### Riesgos y licencias
Ninguno: dato propio, assets propios, cero material de terceros.

---

## Idea 2 — «El número de Dios es 20»

**Duración objetivo:** 42 s · **Dificultad de producción:** media-alta · **Depende de resolver la captura 3D**

### Gancho (0-2 s)
Un cubo 3×3×3 girando se desordena de golpe. Rótulo:

> **43.252.003.274.489.856.000 posiciones.**
> **Todas se resuelven en 20 movimientos o menos.**

### Estructura

| Tiempo | Qué pasa | Idea |
|---|---|---|
| 0-2 s | Cubo que estalla en desorden + la cifra | Gancho: número absurdo y promesa rotunda |
| 2-10 s | La cifra se construye: 8!·3⁷·(12!/2)·2¹¹ | De dónde sale: esquinas, aristas, lo que la física del cubo prohíbe |
| 10-20 s | Un contador probando una posición por segundo; el reloj se dispara | **1,37 billones de años**: unas 100 veces la edad del universo |
| 20-30 s | De fuerza bruta a matemáticas: el espacio se pliega en grupos | Cómo se demostró: simetrías y cosets, no probar una a una |
| 30-38 s | El superflip; contador de movimientos que nunca pasa de 20 | 1995: existe una posición que necesita 20. 2010: ninguna necesita más |
| 38-42 s | Cierre | **«20 movimientos. Siempre.»** |

Presupuesto de voz: ~110-120 palabras. Es la más densa de las tres; si al medir el guion se pasa de 45 s, se recorta el bloque 20-30 s.

### Estilo visual
3D limpio tipo producto: cubo sobre fondo oscuro, luz dura, sombra marcada, cortes al ritmo de los giros. La familia de estilos a mirar en Lemo es la de **despiece / teardown**. Es la idea que mejor luce el stack Three.js del repo.

### Pipeline
Dos caminos, hay que decidir antes de empezar:
- **A — Three.js + captura headless.** Lo natural, y encaja con `packages/three-scenes`. Necesita Chromium para capturar frame a frame con timestep fijo. En las sesiones en la nube ya está preinstalado (ver §6 de la revisión); en local haría falta instalarlo.
- **B — Cubo proyectado en `render-core`.** Un 3×3×3 son 27 cubos de caras planas: con proyección y orden por profundidad se resuelve sin motor 3D ni navegador, 100 % determinista y con lo que ya hay instalado. Menos lucido, cero dependencias nuevas.

Mi recomendación: si esta es la elegida, **B** para el primer corte y **A** cuando la captura headless esté resuelta y probada.

### Fuentes
- cube20.org, «God's Number is 20» — https://www.cube20.org/ (número de posiciones, la tabla histórica de cotas, y los 20 movimientos en la métrica de media vuelta)
- La demostración: Rokicki, Kociemba, Davidson y Dethridge (julio de 2010), publicada en *SIAM Journal on Discrete Mathematics* 27(2) — PDF en https://kociemba.org/math/papers/rubik20.pdf y resumen en https://kociemba.org/moves20.htm
- Superflip, 20 movimientos, Michael Reid 1995: enlazado desde la tabla de cube20.org
- Métrica de cuarto de vuelta, el número es 26: https://www.cube20.org/qtm/
- **Comprobado en esta sesión:** 8!·3⁷·(12!/2)·2¹¹ da exactamente 43.252.003.274.489.856.000; a una posición por segundo son 1,37·10¹² años, 99,4 veces la edad del universo (13.787 millones de años).

### A verificar antes de guionizar
- Decir **en qué métrica** vale el 20 (cualquier giro de una cara es un movimiento). Sin eso, el dato está incompleto y es el error típico en los vídeos de este tema.
- La edad del universo que usemos (13.787 millones de años, Planck 2018) necesita su propia cita en el guion.
- Si se menciona el cómputo donado por Google (~35 años-CPU), citarlo desde cube20.org.

### Riesgos y licencias
**Marca.** El cubo 3×3×3 está asociado comercialmente a «Rubik's». Plan: llamarlo **cubo 3×3×3** en voz y rótulos, no usar el nombre ni el logo de la marca, y usar **nuestra propia paleta** de seis colores en vez de la combinación comercial. Geometría y animación son nuestras, hechas en código. Con eso la historia habla del resultado matemático, no de un producto.

---

## Idea 3 — «Toda el agua del planeta cabe en una bola de 1.385 km»

**Duración objetivo:** 40 s · **Dificultad de producción:** baja-media · **Se puede renderizar hoy, con matices**

### Gancho (0-2 s)
La Tierra, de perfil. A su lado aparece una bola azul sorprendentemente pequeña. Rótulo:

> **Toda el agua del planeta es esa bola.**

### Estructura

| Tiempo | Qué pasa | Idea |
|---|---|---|
| 0-2 s | Tierra + bola azul de 1.385 km | Gancho: la escala no es la que uno imagina |
| 2-10 s | La bola se rotula: 1.386 millones de km³ | Toda el agua: océanos, hielo, subsuelo, atmósfera y seres vivos |
| 10-20 s | La bola se parte: 96,5 % se va a un lado | Océanos. Solo el **2,5 %** es agua dulce |
| 20-30 s | El 2,5 % se vuelve a partir: hielo 68,7 %, subsuelo 30,1 % | Casi toda el agua dulce está congelada o bajo tierra |
| 30-37 s | Queda una bola de **56 km**: lagos y ríos de agua dulce | **Los ríos son el 0,0002 % del agua del planeta** |
| 37-40 s | Cierre sobre la bola pequeña | «De esa gota vive casi todo lo que no es mar» |

Presupuesto de voz: ~95-105 palabras.

### Estilo visual
Comparación de escala sobre negro, con las esferas luminosas y una sola cifra en pantalla cada vez. La gracia está en que **los tamaños son exactos**: el radio va como la raíz cúbica del volumen, y en código eso es una línea, no un criterio artístico. Familia de estilos a mirar en Lemo: **satellite briefing** o **dataviz**. Dos variantes posibles: círculos 2D en `render-core` (áreas exactas, listo hoy) o esferas en Three.js (más bonito, depende de la captura headless, igual que la idea 2).

### Fuentes
- USGS Water Science School, «How Much Water is There on Earth?» — https://www.usgs.gov/water-science-school/science/how-much-water-there-earth (1.386 millones de km³; bola de ~1.385 km de diámetro)
- USGS Water Science School, «Where is Earth's Water?» — https://www.usgs.gov/water-science-school/science/where-earths-water (tabla completa: océanos 96,54 % del total; hielo y glaciares 68,7 % del agua dulce; subterránea dulce 30,1 %; ríos 2.120 km³, 0,0002 % del total)
- La estimación de USGS viene del trabajo de Igor Shiklomanov publicado en Gleick, *Water in Crisis* (1993): la propia página de USGS la presenta como **«una estimación»**, y el guion debe decirlo así.
- **Comprobado en esta sesión** con la fórmula d = (6V/π)^(1/3), a partir de los volúmenes de la tabla de USGS: toda el agua → **1.383 km** de diámetro (USGS redondea a 1.385); agua dulce líquida (subterránea dulce + lagos + ríos + pantanos, ≈10,63 millones de km³) → **272,8 km**; lagos dulces + ríos (93.113 km³) → **56,2 km**. Los tres tamaños de la animación salen, por tanto, de la tabla y de una fórmula, no de una imagen copiada.

### A verificar antes de guionizar
- Fijar la composición exacta de la bola mediana contra la página de USGS (si incluye humedad del suelo o no cambia el diámetro en algún kilómetro) y dejar la cifra elegida escrita en el `script.md` con su celda de la tabla.
- Decidir si se dice 96,5 % o 96,54 %, y mantener el mismo redondeo en voz y rótulo.
- Que el gráfico de la Tierra sea **nuestro**: una esfera con relieve esquemático generada en código, no una foto de la NASA ni la imagen de la bola de USGS (que es de dominio público, pero el objetivo es que todo el frame sea propio).

### Riesgos y licencias
Datos de una agencia pública, citables, sin coste. Único cuidado: no reutilizar la ilustración famosa de USGS; la nuestra se genera desde los números.

---

## Recomendación

Si Alexander quiere **publicar la primera historia pronto y con el mínimo riesgo técnico: Idea 1**. Se renderiza con lo que ya está instalado y verificado, el dato es nuestro y reproducible, no hay un solo asset de terceros y el gancho discute con la intuición del espectador, que es lo que retiene en los dos primeros segundos.

Si lo que quiere es **estrenar el stack 3D y que se vea**: Idea 2, empezando por el camino B para no bloquearse con la captura headless.

**Idea 3** es la que mejor funcionaría como serie («escalas que no te imaginas»), y es la mejor segunda historia independientemente de cuál sea la primera.

En los tres casos, el siguiente paso es el mismo: Alexander elige, y entonces se abre `stories/2026-12-XX-<slug>/` con `brief.md` y `script.md` completos, cada dato con su fuente en su fila, para que los apruebe **antes** de animar.
