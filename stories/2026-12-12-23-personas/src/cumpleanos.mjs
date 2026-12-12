// La matemática de la historia: es la FUENTE del dato, no una ilustración.
// Ejecutable por sí solo para que cualquiera reproduzca las cifras del vídeo:
//   node stories/2026-12-12-23-personas/src/cumpleanos.mjs
// Supuestos, que el vídeo dice en pantalla: 365 días equiprobables, sin 29 de febrero.

/** Probabilidad de que al menos dos de n personas compartan cumpleaños. */
export function probabilidad(n) {
  if (n < 2) return 0;
  if (n > 365) return 1;
  let sinRepetir = 1;
  for (let k = 0; k < n; k++) sinRepetir *= (365 - k) / 365;
  return 1 - sinRepetir;
}

/** Primer n cuya probabilidad alcanza el umbral u (0-1). */
export function primerNQueSupera(u) {
  for (let n = 1; n <= 366; n++) if (probabilidad(n) >= u) return n;
  return 366;
}

/** Número de parejas distintas en un grupo de n: C(n,2). */
export function parejas(n) {
  return (n * (n - 1)) / 2;
}

/** PRNG con semilla (mulberry32): mismo semilla, misma simulación, mismo MP4. */
export function mulberry32(a) {
  return () => {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * Simula `nClases` grupos de `nPersonas` cumpleaños cada uno.
 * Devuelve, por clase, los días y qué parejas coinciden.
 */
export function simularClases(nClases, nPersonas, semilla) {
  const rand = mulberry32(semilla);
  const clases = [];
  for (let c = 0; c < nClases; c++) {
    const dias = Array.from({ length: nPersonas }, () => Math.floor(rand() * 365));
    const vistos = new Map();
    const repetidos = new Set();
    dias.forEach((d, i) => {
      if (vistos.has(d)) { repetidos.add(i); repetidos.add(vistos.get(d)); }
      else vistos.set(d, i);
    });
    clases.push({ dias, repetidos, coincide: repetidos.size > 0 });
  }
  return { clases, conCoincidencia: clases.filter((c) => c.coincide).length };
}

// Informe: lo que se pega en script.md y en qa.md.
if (import.meta.url === `file://${process.argv[1]}`) {
  const pct = (p) => (p * 100).toFixed(4).replace('.', ',') + ' %';
  console.log('Paradoja del cumpleaños — 365 días equiprobables, sin 29 de febrero');
  console.log('P(n) = 1 − ∏(365−k)/365, k = 0..n−1\n');
  for (const n of [2, 5, 10, 20, 22, 23, 30, 41, 50, 57, 70]) {
    console.log(`  n = ${String(n).padStart(3)}  P = ${pct(probabilidad(n)).padStart(12)}   parejas = ${parejas(n)}`);
  }
  console.log('');
  for (const u of [0.5, 0.9, 0.99, 0.999]) {
    const n = primerNQueSupera(u);
    console.log(`  primer n con P ≥ ${(u * 100).toFixed(1)} %: ${n}  (P = ${pct(probabilidad(n))})`);
  }
  const SEMILLA = 20261212;
  const { conCoincidencia } = simularClases(60, 23, SEMILLA);
  console.log('');
  console.log(`  Simulación del vídeo: 60 clases de 23, semilla ${SEMILLA}`);
  console.log(`  clases con cumpleaños repetido: ${conCoincidencia} de 60 (${((conCoincidencia / 60) * 100).toFixed(1)} %)`);
  console.log(`  esperado por teoría: ${(probabilidad(23) * 60).toFixed(1)} de 60`);
}
