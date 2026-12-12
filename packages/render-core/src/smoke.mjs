// Prueba de humo determinista: canvas por software 1080x1920, 6 s a 30 fps,
// frames RGB crudos a ffmpeg -> MP4 H.264 con texto (drawtext).
// La animación es función pura de t con semilla fija: mismo código, mismo MP4.
import { spawn, spawnSync } from 'node:child_process';
import { existsSync, mkdirSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const W = 1080, H = 1920, FPS = 30, DUR = 6, FRAMES = FPS * DUR;
const root = resolve(dirname(fileURLToPath(import.meta.url)), '../../..');
const out = resolve(root, 'renders/prueba-1.mp4');
mkdirSync(dirname(out), { recursive: true });

// PRNG con semilla (mulberry32) para estrellas reproducibles
function mulberry32(a) {
  return () => {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const rand = mulberry32(20261212);
const stars = Array.from({ length: 160 }, () => ({
  x: rand() * W, y: rand() * H, r: 1 + rand() * 2.5, p: rand() * Math.PI * 2,
}));

// Fondo: degradado vertical azul noche -> violeta (precalculado una vez)
const bg = Buffer.alloc(W * H * 3);
for (let y = 0; y < H; y++) {
  const k = y / H;
  const r = Math.round(16 + 44 * k), g = Math.round(18 + 10 * k), b = Math.round(48 + 62 * k);
  for (let x = 0; x < W; x++) {
    const i = (y * W + x) * 3;
    bg[i] = r; bg[i + 1] = g; bg[i + 2] = b;
  }
}
function disc(buf, cx, cy, rad, [r, g, b], alpha = 1) {
  const x0 = Math.max(0, Math.floor(cx - rad)), x1 = Math.min(W - 1, Math.ceil(cx + rad));
  const y0 = Math.max(0, Math.floor(cy - rad)), y1 = Math.min(H - 1, Math.ceil(cy + rad));
  for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
    const d = Math.hypot(x - cx, y - cy);
    if (d <= rad) {
      const i = (y * W + x) * 3, a = alpha * Math.min(1, (rad - d) / 2 + 0.5);
      buf[i] = buf[i] * (1 - a) + r * a;
      buf[i + 1] = buf[i + 1] * (1 - a) + g * a;
      buf[i + 2] = buf[i + 2] * (1 - a) + b * a;
    }
  }
}
function frame(t) {
  const buf = Buffer.from(bg);
  for (const s of stars) {
    const tw = 0.45 + 0.55 * (0.5 + 0.5 * Math.sin(t * 2.4 + s.p));
    disc(buf, s.x, s.y, s.r, [255, 244, 214], tw);
  }
  // Orbe ámbar que rebota (Diego en abstracto) + anillo
  const cx = W / 2 + Math.sin(t * 1.6) * 180;
  const cy = 760 + Math.abs(Math.sin(t * 2.2)) * -260;
  disc(buf, cx, cy, 150, [255, 140, 40], 0.25);
  disc(buf, cx, cy, 104, [255, 179, 71], 1);
  disc(buf, cx - 34, cy - 38, 30, [255, 226, 170], 0.9);
  const ringR = 190 + 26 * Math.sin(t * 3);
  for (let a = 0; a < Math.PI * 2; a += 0.004) {
    disc(buf, cx + Math.cos(a) * ringR, cy + Math.sin(a) * ringR * 0.42, 5, [140, 220, 255], 0.8);
  }
  // Suelo
  for (let y = 1560; y < H; y++) for (let x = 0; x < W; x++) {
    const i = (y * W + x) * 3;
    buf[i] = 24; buf[i + 1] = 20; buf[i + 2] = 44;
  }
  disc(buf, cx, 1585, 130 - Math.abs(Math.sin(t * 2.2)) * 40, [0, 0, 0], 0.35);
  return buf;
}

// Fuente de los rótulos: no cablear una ruta de distro concreta, o el render
// falla en macOS u otra distro. Se prueba una lista y, si falla, fc-match.
// DejaVu Sans (Bitstream Vera + Arev) está registrada en docs/licenses-manifest.yaml.
function resolverFuente() {
  if (process.env.HISTORIAS_FONT) return process.env.HISTORIAS_FONT;
  const candidatas = [
    '/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',
    '/usr/share/fonts/dejavu/DejaVuSans-Bold.ttf',
    '/usr/share/fonts/TTF/DejaVuSans-Bold.ttf',
    '/opt/homebrew/share/fonts/DejaVuSans-Bold.ttf',
    '/Library/Fonts/DejaVuSans-Bold.ttf',
    '/System/Library/Fonts/Supplemental/Arial Bold.ttf',
  ];
  for (const ruta of candidatas) if (existsSync(ruta)) return ruta;
  const fc = spawnSync('fc-match', ['-f', '%{file}', 'DejaVu Sans:bold'], { encoding: 'utf8' });
  if (fc.status === 0 && fc.stdout && existsSync(fc.stdout.trim())) return fc.stdout.trim();
  console.error(
    'No encuentro una fuente para los rótulos. Instala DejaVu (Debian/Ubuntu: fonts-dejavu-core;\n' +
    'macOS con Homebrew: brew install font-dejavu) o pasa la ruta en HISTORIAS_FONT.',
  );
  process.exit(1);
}
const font = resolverFuente();
const draw = [
  `drawtext=fontfile=${font}:text='Historias de Diego':fontsize=96:fontcolor=white:borderw=3:bordercolor=black@0.55:x=(w-text_w)/2:y=1180:alpha='min(1,max(0,(t-0.4)/0.8))'`,
  `drawtext=fontfile=${font}:text='prueba 1':fontsize=64:fontcolor=0xFFD9A0:borderw=2:bordercolor=black@0.55:x=(w-text_w)/2:y=1320:alpha='min(1,max(0,(t-1.0)/0.8))'`,
].join(',');

const ff = spawn('ffmpeg', [
  '-y', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', `${W}x${H}`, '-r', String(FPS),
  '-i', '-', '-vf', draw, '-an', '-c:v', 'libx264', '-pix_fmt', 'yuv420p',
  '-crf', '18', '-preset', 'medium', '-movflags', '+faststart', out,
], { stdio: ['pipe', 'inherit', 'inherit'] });

// Sin estos dos manejadores, un ffmpeg ausente o muerto a mitad da una excepción
// sin contexto en vez de decir qué pasó (y en un render largo eso cuesta caro).
ff.on('error', (err) => {
  console.error(
    err.code === 'ENOENT'
      ? 'No encuentro ffmpeg en el PATH. Instálalo (6.1+) y vuelve a intentarlo.'
      : `No pude lanzar ffmpeg: ${err.message}`,
  );
  process.exit(1);
});
ff.stdin.on('error', (err) => {
  if (err.code === 'EPIPE') {
    console.error('ffmpeg cerró la entrada antes de tiempo; mira su salida de error de arriba.');
    process.exit(1);
  }
  throw err;
});

for (let f = 0; f < FRAMES; f++) {
  if (!ff.stdin.write(frame(f / FPS))) await new Promise(r => ff.stdin.once('drain', r));
}
ff.stdin.end();
const code = await new Promise(r => ff.on('close', r));
if (code !== 0) { console.error(`ffmpeg salió con código ${code}`); process.exit(code); }
console.log(`OK ${out} (${W}x${H}, ${DUR}s, ${FPS}fps)`);
