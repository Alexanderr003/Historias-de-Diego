// «23 personas» — render determinista, función pura del tiempo.
//   node stories/2026-12-12-23-personas/src/historia.mjs
//   HISTORIA_T=12.4 node .../historia.mjs      -> vuelca ese frame como PNG para revisarlo
//   HISTORIA_DESDE=16 HISTORIA_HASTA=20 ...    -> renderiza solo ese tramo
// Sin Math.random sin semilla, sin relojes: mismo código, mismo MP4.
import { spawn } from 'node:child_process';
import { mkdirSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { resolverFuente } from '../../../packages/render-core/src/fuente.mjs';
import { construirRotulos } from '../../../packages/render-core/src/texto.mjs';
import {
  anillo, componer, crearFondo, crearMascara, disco, diego, figura, limitar,
  linea, mascaraLinea, rect, suave, ventana,
} from '../../../packages/render-core/src/lienzo.mjs';
import { mulberry32, parejas, probabilidad, simularClases } from './cumpleanos.mjs';

const W = 1080, H = 1920, FPS = 30, DUR = 38, FRAMES = FPS * DUR;
const SEMILLA = 20261212; // la fecha del proyecto, fijada antes de ver ningún resultado
const raiz = resolve(dirname(fileURLToPath(import.meta.url)), '..');

// --- Paleta ----------------------------------------------------------------
const C = {
  figura: [112, 106, 164],
  destacada: [255, 179, 71],
  cuerda: [136, 214, 255],
  curva: [255, 179, 71],
  eje: [116, 110, 170],
  celda: [104, 99, 156],
  celdaOn: [255, 140, 62],
  dia: [58, 55, 96],
  diaOn: [255, 179, 71],
  tenue: [150, 144, 200],
};
const fondo = crearFondo(W, H, [13, 15, 40], [47, 26, 84]);

// --- Datos (los mismos que el guion cita) ----------------------------------
const P23 = probabilidad(23);
const sim = simularClases(1000, 23, SEMILLA);
const CLASES_CON_COINCIDENCIA = sim.conCoincidencia;
const diasPrimeraClase = [...new Set(sim.clases[0].dias)].slice(0, 23);

// --- Geometría precalculada ------------------------------------------------
// S1: 183 siluetas en rejilla; 23 de ellas sobreviven y se reagrupan.
const REJILLA = [];
for (let j = 0; j < 13; j++) {
  for (let i = 0; i < 15 && REJILLA.length < 183; i++) {
    REJILLA.push({ x: 92 + i * 64, y: 656 + j * 52 });
  }
}
const SUPERVIVIENTES = Array.from({ length: 23 }, (_, k) => Math.round((k * 182) / 22));
// El destino se asigna por orden espacial (arriba->abajo, izquierda->derecha) para
// que las siluetas no se crucen ni se amontonen a mitad del movimiento.
const DESTINO = new Map();
{
  const ordenadas = [...SUPERVIVIENTES].sort((a, b) => REJILLA[a].y - REJILLA[b].y || REJILLA[a].x - REJILLA[b].x);
  const filas = [ordenadas.slice(0, 12), ordenadas.slice(12)];
  filas.forEach((fila, f) => {
    fila.sort((a, b) => REJILLA[a].x - REJILLA[b].x);
    fila.forEach((idx, i) => {
      DESTINO.set(idx, { x: 540 + (i - (fila.length - 1) / 2) * 80, y: 876 + f * 196 });
    });
  });
}

// S2: 365 días.
const DIAS = [];
for (let j = 0; j < 20; j++) {
  for (let i = 0; i < 19 && DIAS.length < 365; i++) DIAS.push({ x: 88 + i * 48, y: 640 + j * 38 });
}

// S3/S4: 23 personas en círculo.
const CIRCULO = Array.from({ length: 23 }, (_, k) => {
  const a = -Math.PI / 2 + (k / 23) * Math.PI * 2;
  return { x: 540 + Math.cos(a) * 338, y: 1000 + Math.sin(a) * 338 };
});
const PAREJAS = [];
for (let i = 0; i < 23; i++) for (let j = i + 1; j < 23; j++) PAREJAS.push([i, j]);
{ // barajado con semilla: las cuerdas aparecen repartidas, no en abanico
  const r = mulberry32(SEMILLA ^ 0x5f5f);
  for (let i = PAREJAS.length - 1; i > 0; i--) {
    const j = Math.floor(r() * (i + 1));
    [PAREJAS[i], PAREJAS[j]] = [PAREJAS[j], PAREJAS[i]];
  }
}

// S5: curva de probabilidad.
const N_MAX = 60, PX = 130, PW = 820, PY = 700, PH = 540;
const curvaX = (n) => PX + (n / N_MAX) * PW;
const curvaY = (p) => PY + PH - p * PH;

// S6: 1.000 clases.
const CELDAS = [];
for (let j = 0; j < 40; j++) {
  for (let i = 0; i < 25; i++) CELDAS.push({ x: 90 + i * 36, y: 620 + j * 19, idx: j * 25 + i });
}

// --- Máscaras acumulativas (se rasterizan una vez, se componen por frame) ---
const mCuerdas = crearMascara(W, H); let cuerdasHechas = 0;
function cuerdasHasta(n) {
  if (n < cuerdasHechas) { mCuerdas.d.fill(0); cuerdasHechas = 0; mCuerdas.x0 = W; mCuerdas.y0 = H; mCuerdas.x1 = -1; mCuerdas.y1 = -1; }
  for (; cuerdasHechas < n; cuerdasHechas++) {
    const [a, b] = PAREJAS[cuerdasHechas];
    mascaraLinea(mCuerdas, CIRCULO[a].x, CIRCULO[a].y, CIRCULO[b].x, CIRCULO[b].y, 2.2);
  }
}
const mRadios = crearMascara(W, H); let radiosHechos = 0;
function radiosHasta(n) {
  if (n < radiosHechos) { mRadios.d.fill(0); radiosHechos = 0; mRadios.x0 = W; mRadios.y0 = H; mRadios.x1 = -1; mRadios.y1 = -1; }
  for (; radiosHechos < n; radiosHechos++) {
    const o = CIRCULO[0], d = CIRCULO[radiosHechos + 1];
    mascaraLinea(mRadios, o.x, o.y, d.x, d.y, 3);
  }
}
const mCurva = crearMascara(W, H); let curvaHasta = 0;
function curvaProgreso(nFinal) {
  if (nFinal < curvaHasta) { mCurva.d.fill(0); curvaHasta = 0; mCurva.x0 = W; mCurva.y0 = H; mCurva.x1 = -1; mCurva.y1 = -1; }
  for (; curvaHasta < nFinal; curvaHasta++) {
    const n0 = curvaHasta, n1 = curvaHasta + 1;
    mascaraLinea(mCurva, curvaX(n0), curvaY(probabilidad(n0)), curvaX(n1), curvaY(probabilidad(n1)), 7);
  }
}

// --- Escenas ---------------------------------------------------------------
function escenaHook(buf, t) {
  const a = ventana(t, 0, 2.35, 0.25, 0.25);
  if (a <= 0) return;
  const colapso = suave(t, 1.25, 1.92);
  const sup = new Set(SUPERVIVIENTES);
  REJILLA.forEach((p, i) => {
    const entrada = suave(t, (i / 183) * 0.30, 0.22 + (i / 183) * 0.30);
    if (entrada <= 0) return;
    if (sup.has(i)) {
      const d = DESTINO.get(i);
      const x = p.x + (d.x - p.x) * colapso, y = p.y + (d.y - p.y) * colapso;
      const alto = 44 + 52 * colapso;
      figura(buf, W, H, x, y, alto, colapso > 0.1 ? C.destacada : C.figura, a * entrada);
    } else {
      const fuera = suave(t, 1.25, 1.72);
      figura(buf, W, H, p.x, p.y, 44 * (1 - fuera), C.figura, a * entrada * (1 - fuera));
    }
  });
  const bob = Math.sin(t * 3.4) * 6;
  diego(buf, W, H, 906, 1512 + bob, 58, a * suave(t, 0.25, 0.60), Math.sin(t * 2.1) * 0.05);
}

function escenaCalendario(buf, t) {
  const a = ventana(t, 2.30, 5.05, 0.3, 0.25);
  if (a <= 0) return;
  const marcados = new Set(diasPrimeraClase);
  DIAS.forEach((p, i) => {
    const entrada = suave(t, 2.45 + (i / 365) * 0.85, 2.70 + (i / 365) * 0.85);
    if (entrada <= 0) return;
    const on = marcados.has(i) ? suave(t, 3.85, 4.45) : 0;
    const color = on > 0.5 ? C.diaOn : C.dia;
    rect(buf, W, H, p.x, p.y, 40, 30, 7, color, a * entrada * (on > 0 ? 0.55 + 0.45 * on : 1));
  });
}

function escenaCirculo(buf, t) {
  const a = ventana(t, 5.05, 16.05, 0.3, 0.3);
  if (a <= 0) return;
  // Radios desde una persona (22 comparaciones)
  const aRad = ventana(t, 5.4, 8.6, 0.2, 0.35);
  if (aRad > 0) {
    radiosHasta(Math.round(limitar((t - 5.55) / 1.35) * 22));
    componer(buf, W, mRadios, C.destacada, a * aRad * 0.75);
  }
  // Todas las parejas
  const aCue = ventana(t, 8.8, 16.05, 0.35, 0.3);
  if (aCue > 0) {
    cuerdasHasta(Math.round(limitar((t - 8.95) / 4.85) * PAREJAS.length));
    componer(buf, W, mCuerdas, C.cuerda, a * aCue * 0.62);
  }
  // Halo oscuro para que el contador se lea sobre la maraña de cuerdas
  const aHalo = Math.max(ventana(t, 5.4, 8.70, 0.25, 0.3), ventana(t, 8.9, 15.95, 0.3, 0.3));
  if (aHalo > 0) {
    const i = (1000 * W + 540) * 3;
    const colorFondo = [fondo[i], fondo[i + 1], fondo[i + 2]];
    for (let r = 212; r > 0; r -= 6) disco(buf, W, H, 540, 1000, r, colorFondo, a * aHalo * 0.055);
  }
  CIRCULO.forEach((p, k) => {
    const entrada = suave(t, 5.15 + k * 0.012, 5.45 + k * 0.012);
    const destaca = k === 0 && t < 8.9 ? 1 : 0;
    figura(buf, W, H, p.x, p.y, 76, destaca ? C.destacada : C.figura, a * entrada);
    if (destaca) anillo(buf, W, H, p.x, p.y - 4, 56, 3, C.destacada, a * 0.5 * suave(t, 5.3, 5.7));
  });
}

function escenaCurva(buf, t) {
  const a = ventana(t, 16.05, 27.25, 0.35, 0.3);
  if (a <= 0) return;
  // Ejes
  linea(buf, W, H, PX, PY + PH, PX + PW, PY + PH, 3, C.eje, a * 0.9);
  linea(buf, W, H, PX, PY + PH, PX, PY, 3, C.eje, a * 0.9);
  // Línea del 50 %, discontinua
  const y50 = curvaY(0.5);
  for (let x = PX; x < PX + PW; x += 26) linea(buf, W, H, x, y50, Math.min(x + 14, PX + PW), y50, 2, C.tenue, a * 0.5);
  // Curva
  curvaProgreso(Math.round(limitar((t - 16.55) / 4.6) * N_MAX));
  componer(buf, W, mCurva, C.curva, a);
  // Marca en n = 23
  const aM = suave(t, 21.7, 22.2) * a;
  if (aM > 0) {
    const x = curvaX(23), y = curvaY(P23);
    for (let yy = y; yy < PY + PH; yy += 24) linea(buf, W, H, x, yy, x, Math.min(yy + 13, PY + PH), 2, C.destacada, aM * 0.6);
    disco(buf, W, H, x, y, 15, C.destacada, aM);
    disco(buf, W, H, x, y, 26, C.destacada, aM * 0.25);
  }
}

function escenaClases(buf, t) {
  const a = ventana(t, 27.25, 34.35, 0.35, 0.3);
  if (a <= 0) return;
  CELDAS.forEach((c) => {
    const entrada = suave(t, 27.55 + (c.idx / 1000) * 3.1, 27.75 + (c.idx / 1000) * 3.1);
    if (entrada <= 0) return;
    const on = sim.clases[c.idx].coincide;
    rect(buf, W, H, c.x, c.y, 30, 15, 4, on ? C.celdaOn : C.celda, a * entrada);
  });
}

function escenaCierre(buf, t) {
  const a = ventana(t, 34.35, 38.0, 0.35, 0.0);
  if (a <= 0) return;
  const bob = Math.sin((t - 34.35) * 3.0) * 7;
  const escala = 150 * (0.82 + 0.18 * suave(t, 34.4, 35.0));
  diego(buf, W, H, 540, 1010 + bob, escala, a, Math.sin((t - 34.35) * 1.8) * 0.04);
}

function frame(t) {
  const buf = Buffer.from(fondo);
  escenaHook(buf, t);
  escenaCalendario(buf, t);
  escenaCirculo(buf, t);
  escenaCurva(buf, t);
  escenaClases(buf, t);
  escenaCierre(buf, t);
  return buf;
}

// --- Rótulos ---------------------------------------------------------------
const AMBAR = '0xFFB347';
const rotulos = [
  // S1
  { t0: -0.30, t1: 2.30, tamano: 64, y: 272, interlinea: 80, entra: 0.30, lineas: ['¿Cuántas personas', 'hacen falta para que', 'dos cumplan', 'el mismo día?'] },
  { t0: 1.35, t1: 2.30, tamano: 104, y: 1330, color: AMBAR, lineas: ['No son 183.'] },
  // S2
  { t0: 2.55, t1: 5.00, tamano: 92, y: 300, lineas: ['365 días.'] },
  { t0: 3.30, t1: 5.00, tamano: 60, y: 1440, lineas: ['Un grupo de 23', 'parece poquísimo.'] },
  // S3
  { t0: 5.35, t1: 8.70, tamano: 64, y: 300, lineas: ['No te comparas tú', 'con los demás.'] },
  { t0: 5.60, t1: 8.70, tamano: 112, y: 930, color: AMBAR, contador: { expr: 'floor(min(22,max(0,(t-5.55)/1.35*22)))' } },
  { t0: 6.10, t1: 8.70, tamano: 42, y: 1070, color: '0xCFC8FF', lineas: ['comparaciones'] },
  // S4
  { t0: 9.00, t1: 12.30, tamano: 64, y: 300, lineas: ['Se comparan TODAS', 'las parejas.'] },
  { t0: 9.10, t1: 15.90, tamano: 124, y: 915, color: AMBAR, contador: { expr: `floor(min(253,max(0,(t-8.95)/4.85*253)))` } },
  { t0: 9.40, t1: 15.90, tamano: 42, y: 1075, color: '0xCFC8FF', lineas: ['parejas'] },
  { t0: 12.80, t1: 15.90, tamano: 64, y: 300, lineas: ['23 personas,', '253 parejas.'] },
  // S5
  { t0: 16.25, t1: 20.30, tamano: 58, y: 300, lineas: ['Cada pareja es una', 'oportunidad de coincidir.'] },
  { t0: 20.70, t1: 27.10, tamano: 66, y: 300, lineas: ['Más probable', 'que improbable.'] },
  { t0: 17.20, t1: 27.10, tamano: 34, y: 1258, x: 130, color: '0xA9A2DD', lineas: ['0'] },
  { t0: 17.20, t1: 27.10, tamano: 34, y: 1258, x: 876, color: '0xA9A2DD', lineas: ['60 personas'] },
  { t0: 18.00, t1: 27.10, tamano: 34, y: 922, x: 206, color: '0xA9A2DD', lineas: ['50 %'] },
  { t0: 21.90, t1: 27.10, tamano: 40, y: 1258, x: 444, color: AMBAR, lineas: ['23'] },
  { t0: 21.90, t1: 27.10, tamano: 54, y: 1330, lineas: ['Con 23 personas:'] },
  { t0: 22.30, t1: 27.10, tamano: 124, y: 1400, color: AMBAR, lineas: ['50,7 %'] },
  // S6
  { t0: 27.60, t1: 31.40, tamano: 62, y: 290, lineas: ['1.000 clases de 23.'] },
  { t0: 28.10, t1: 34.20, tamano: 118, y: 380, color: AMBAR, contador: { expr: `floor(min(${CLASES_CON_COINCIDENCIA},max(0,(t-27.75)/3.1*${CLASES_CON_COINCIDENCIA})))` } },
  { t0: 31.70, t1: 34.20, tamano: 46, y: 520, color: '0xCFC8FF', lineas: ['con dos cumpleaños iguales'] },
  { t0: 32.60, t1: 34.20, tamano: 50, y: 1450, lineas: ['La teoría decía 50,7 %.'] },
  // S7
  { t0: 34.55, t1: 38.00, tamano: 60, y: 300, lineas: ['41 personas → 90 %', '57 personas → 99 %'] },
  { t0: 35.70, t1: 38.00, tamano: 86, y: 1330, color: AMBAR, lineas: ['Cuenta tu grupo.'] },
  { t0: 36.70, t1: 38.00, tamano: 40, y: 1470, color: '0xCFC8FF', lineas: ['Historias de Diego'] },
];

// --- Render ----------------------------------------------------------------
const fuente = resolverFuente();
const { filtro, limpiar } = construirRotulos(rotulos, fuente);
const soloT = process.env.HISTORIA_T ? Number(process.env.HISTORIA_T) : null;
const desde = Number(process.env.HISTORIA_DESDE ?? 0);
const hasta = Number(process.env.HISTORIA_HASTA ?? DUR);

const salida = soloT === null
  ? resolve(raiz, 'renders/23-personas.mp4')
  : resolve(raiz, `renders/frame-${soloT}.png`);
mkdirSync(dirname(salida), { recursive: true });

const comunes = ['-y', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', `${W}x${H}`, '-r', String(FPS), '-i', '-'];
const args = soloT === null
  ? [...comunes, '-vf', filtro, '-an', '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-crf', '18',
     '-preset', 'medium', '-movflags', '+faststart', salida]
  : [...comunes, '-vf', `setpts=PTS+${soloT}/TB,${filtro}`, '-frames:v', '1', '-update', '1', salida];

const ff = spawn('ffmpeg', ['-v', 'error', ...args], { stdio: ['pipe', 'inherit', 'inherit'] });
ff.on('error', (err) => {
  console.error(err.code === 'ENOENT'
    ? 'No encuentro ffmpeg en el PATH. Instálalo (6.1+) y vuelve a intentarlo.'
    : `No pude lanzar ffmpeg: ${err.message}`);
  process.exit(1);
});
ff.stdin.on('error', (err) => {
  if (err.code === 'EPIPE') { console.error('ffmpeg cerró la entrada antes de tiempo.'); process.exit(1); }
  throw err;
});

const t0 = Date.now();
if (soloT !== null) {
  ff.stdin.write(frame(soloT));
} else {
  const f0 = Math.round(desde * FPS), f1 = Math.min(FRAMES, Math.round(hasta * FPS));
  for (let f = f0; f < f1; f++) {
    if (!ff.stdin.write(frame(f / FPS))) await new Promise((r) => ff.stdin.once('drain', r));
    if ((f - f0) % 150 === 0) process.stderr.write(`\r  frame ${f - f0}/${f1 - f0}   `);
  }
  process.stderr.write('\r');
}
ff.stdin.end();
const code = await new Promise((r) => ff.on('close', r));
limpiar();
if (code !== 0) { console.error(`ffmpeg salió con código ${code}`); process.exit(code); }
console.log(`OK ${salida}  (${((Date.now() - t0) / 1000).toFixed(1)} s)`);
if (soloT === null) {
  console.log(`   ${W}x${H}, ${DUR} s, ${FPS} fps · simulación: ${CLASES_CON_COINCIDENCIA}/1000 clases con coincidencia`);
}
