// Rasterizador por software, sin dependencias: buffer RGB24 de W*H*3.
// Todo dibuja con cobertura antialias de 1 px y se mezcla por alfa.
// Nada aquí lee el reloj ni usa Math.random: el frame es función pura del tiempo.

/** Mezcla un color sobre el píxel i del buffer con alfa a (0-1). */
export function mezclar(buf, i, color, a) {
  if (a <= 0) return;
  if (a >= 1) { buf[i] = color[0]; buf[i + 1] = color[1]; buf[i + 2] = color[2]; return; }
  buf[i] += (color[0] - buf[i]) * a;
  buf[i + 1] += (color[1] - buf[i + 1]) * a;
  buf[i + 2] += (color[2] - buf[i + 2]) * a;
}

/** Fondo de degradado vertical, precalculado una vez. */
export function crearFondo(W, H, arriba, abajo) {
  const bg = Buffer.alloc(W * H * 3);
  for (let y = 0; y < H; y++) {
    const k = y / (H - 1);
    const r = Math.round(arriba[0] + (abajo[0] - arriba[0]) * k);
    const g = Math.round(arriba[1] + (abajo[1] - arriba[1]) * k);
    const b = Math.round(arriba[2] + (abajo[2] - arriba[2]) * k);
    for (let x = 0; x < W; x++) {
      const i = (y * W + x) * 3;
      bg[i] = r; bg[i + 1] = g; bg[i + 2] = b;
    }
  }
  return bg;
}

export function disco(buf, W, H, cx, cy, rad, color, alpha = 1) {
  if (alpha <= 0 || rad <= 0) return;
  const x0 = Math.max(0, Math.floor(cx - rad - 1)), x1 = Math.min(W - 1, Math.ceil(cx + rad + 1));
  const y0 = Math.max(0, Math.floor(cy - rad - 1)), y1 = Math.min(H - 1, Math.ceil(cy + rad + 1));
  for (let y = y0; y <= y1; y++) {
    const dy = y - cy;
    for (let x = x0; x <= x1; x++) {
      const dx = x - cx;
      const cob = rad + 0.5 - Math.sqrt(dx * dx + dy * dy);
      if (cob > 0) mezclar(buf, (y * W + x) * 3, color, Math.min(1, cob) * alpha);
    }
  }
}

export function anillo(buf, W, H, cx, cy, rad, grosor, color, alpha = 1) {
  if (alpha <= 0) return;
  const ext = rad + grosor / 2;
  const x0 = Math.max(0, Math.floor(cx - ext - 1)), x1 = Math.min(W - 1, Math.ceil(cx + ext + 1));
  const y0 = Math.max(0, Math.floor(cy - ext - 1)), y1 = Math.min(H - 1, Math.ceil(cy + ext + 1));
  for (let y = y0; y <= y1; y++) {
    const dy = y - cy;
    for (let x = x0; x <= x1; x++) {
      const dx = x - cx;
      const d = Math.abs(Math.sqrt(dx * dx + dy * dy) - rad);
      const cob = grosor / 2 + 0.5 - d;
      if (cob > 0) mezclar(buf, (y * W + x) * 3, color, Math.min(1, cob) * alpha);
    }
  }
}

/** Rectángulo de esquinas redondeadas (distancia con signo). */
export function rect(buf, W, H, x, y, w, h, radio, color, alpha = 1) {
  if (alpha <= 0 || w <= 0 || h <= 0) return;
  const r = Math.min(radio, w / 2, h / 2);
  const cx = x + w / 2, cy = y + h / 2, hw = w / 2 - r, hh = h / 2 - r;
  const x0 = Math.max(0, Math.floor(x - 1)), x1 = Math.min(W - 1, Math.ceil(x + w + 1));
  const y0 = Math.max(0, Math.floor(y - 1)), y1 = Math.min(H - 1, Math.ceil(y + h + 1));
  for (let py = y0; py <= y1; py++) {
    const qy = Math.abs(py - cy) - hh;
    for (let px = x0; px <= x1; px++) {
      const qx = Math.abs(px - cx) - hw;
      const fuera = Math.hypot(Math.max(qx, 0), Math.max(qy, 0));
      const d = fuera + Math.min(Math.max(qx, qy), 0) - r;
      const cob = 0.5 - d;
      if (cob > 0) mezclar(buf, (py * W + px) * 3, color, Math.min(1, cob) * alpha);
    }
  }
}

/** Línea gruesa, estampando discos a lo largo del segmento (alfa 1). */
export function linea(buf, W, H, x1, y1, x2, y2, grosor, color, alpha = 1) {
  const len = Math.hypot(x2 - x1, y2 - y1);
  const pasos = Math.max(1, Math.ceil(len * 2));
  for (let i = 0; i <= pasos; i++) {
    const u = i / pasos;
    disco(buf, W, H, x1 + (x2 - x1) * u, y1 + (y2 - y1) * u, grosor / 2, color, alpha);
  }
}

// --- Máscaras de cobertura -------------------------------------------------
// Para trazos que se acumulan (253 cuerdas, la curva): se rasterizan UNA vez en
// una máscara de cobertura y se componen por frame. Así no se vuelven a dibujar
// 1.140 veces, y al componer con alfa no se oscurecen los solapes.

export function crearMascara(W, H) {
  return { d: new Uint8Array(W * H), W, H, x0: W, y0: H, x1: -1, y1: -1 };
}

function marcar(m, x, y, cob) {
  const i = y * m.W + x;
  const v = Math.round(cob * 255);
  if (v > m.d[i]) m.d[i] = v;
  if (x < m.x0) m.x0 = x;
  if (x > m.x1) m.x1 = x;
  if (y < m.y0) m.y0 = y;
  if (y > m.y1) m.y1 = y;
}

export function mascaraDisco(m, cx, cy, rad) {
  const x0 = Math.max(0, Math.floor(cx - rad - 1)), x1 = Math.min(m.W - 1, Math.ceil(cx + rad + 1));
  const y0 = Math.max(0, Math.floor(cy - rad - 1)), y1 = Math.min(m.H - 1, Math.ceil(cy + rad + 1));
  for (let y = y0; y <= y1; y++) {
    const dy = y - cy;
    for (let x = x0; x <= x1; x++) {
      const dx = x - cx;
      const cob = rad + 0.5 - Math.sqrt(dx * dx + dy * dy);
      if (cob > 0) marcar(m, x, y, Math.min(1, cob));
    }
  }
}

export function mascaraLinea(m, x1, y1, x2, y2, grosor) {
  const len = Math.hypot(x2 - x1, y2 - y1);
  const pasos = Math.max(1, Math.ceil(len * 2));
  for (let i = 0; i <= pasos; i++) {
    const u = i / pasos;
    mascaraDisco(m, x1 + (x2 - x1) * u, y1 + (y2 - y1) * u, grosor / 2);
  }
}

/** Compone la máscara sobre el buffer, solo dentro de su caja. */
export function componer(buf, W, m, color, alpha = 1) {
  if (alpha <= 0 || m.x1 < 0) return;
  for (let y = m.y0; y <= m.y1; y++) {
    const fila = y * m.W;
    for (let x = m.x0; x <= m.x1; x++) {
      const v = m.d[fila + x];
      if (v) mezclar(buf, (y * W + x) * 3, color, (v / 255) * alpha);
    }
  }
}

// --- Figuras ---------------------------------------------------------------

/** Silueta de persona centrada en (x, y), de altura total `alto`. */
export function figura(buf, W, H, x, y, alto, color, alpha = 1) {
  if (alpha <= 0) return;
  disco(buf, W, H, x, y - alto * 0.29, alto * 0.185, color, alpha);
  const ancho = alto * 0.52, altoCuerpo = alto * 0.50;
  rect(buf, W, H, x - ancho / 2, y - alto * 0.10, ancho, altoCuerpo, ancho * 0.40, color, alpha);
}

/**
 * Diego, el demonito chibi. PROVISIONAL: dibujo de trabajo para esta prueba,
 * pendiente del diseño que apruebe Alexander (packages/character-diego, fase 3).
 * s = radio de la cabeza; (x, y) = centro de la cabeza.
 */
export function diego(buf, W, H, x, y, s, alpha = 1, inclinacion = 0) {
  if (alpha <= 0) return;
  const cuerpo = [226, 85, 70], oscuro = [46, 26, 46], claro = [255, 164, 132], blanco = [255, 242, 232];
  const gx = (dx, dy) => x + dx * Math.cos(inclinacion) - dy * Math.sin(inclinacion);
  const gy = (dx, dy) => y + dx * Math.sin(inclinacion) + dy * Math.cos(inclinacion);
  // Cola, detrás
  for (let i = 0; i <= 16; i++) {
    const u = i / 16, a = -0.5 + u * 2.2;
    const dx = s * (0.95 + 0.42 * Math.sin(a) + u * 0.25), dy = s * (0.55 - 0.42 * Math.cos(a) + u * 0.45);
    disco(buf, W, H, gx(dx, dy), gy(dx, dy), s * (0.11 - 0.05 * u), cuerpo, alpha);
  }
  const puntaX = s * 1.55, puntaY = s * 1.15;
  disco(buf, W, H, gx(puntaX, puntaY), gy(puntaX, puntaY), s * 0.17, cuerpo, alpha);
  // Cuernos
  for (const lado of [-1, 1]) {
    for (let i = 0; i <= 10; i++) {
      const u = i / 10;
      const dx = lado * s * (0.56 + 0.30 * u), dy = -s * (0.78 + 0.52 * u + 0.12 * u * u);
      disco(buf, W, H, gx(dx, dy), gy(dx, dy), s * (0.17 - 0.14 * u), oscuro, alpha);
    }
  }
  // Pies
  for (const lado of [-1, 1]) disco(buf, W, H, gx(lado * s * 0.40, s * 1.00), gy(lado * s * 0.40, s * 1.00), s * 0.20, cuerpo, alpha);
  // Cabeza-cuerpo
  disco(buf, W, H, x, y, s, cuerpo, alpha);
  // Mejillas
  for (const lado of [-1, 1]) disco(buf, W, H, gx(lado * s * 0.60, s * 0.22), gy(lado * s * 0.60, s * 0.22), s * 0.16, claro, alpha * 0.55);
  // Ojos
  for (const lado of [-1, 1]) {
    disco(buf, W, H, gx(lado * s * 0.33, -s * 0.10), gy(lado * s * 0.33, -s * 0.10), s * 0.19, oscuro, alpha);
    disco(buf, W, H, gx(lado * s * 0.33 - s * 0.07, -s * 0.18), gy(lado * s * 0.33 - s * 0.07, -s * 0.18), s * 0.07, blanco, alpha);
  }
  // Sonrisa
  for (let i = 0; i <= 12; i++) {
    const u = i / 12, dx = s * (-0.22 + 0.44 * u), dy = s * (0.34 + 0.16 * Math.sin(Math.PI * u));
    disco(buf, W, H, gx(dx, dy), gy(dx, dy), s * 0.045, oscuro, alpha);
  }
}

// --- Tiempo ----------------------------------------------------------------

export const limitar = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
/** Rampa suave de 0 a 1 entre a y b (smoothstep). */
export function suave(t, a, b) {
  const u = limitar((t - a) / (b - a));
  return u * u * (3 - 2 * u);
}
/** Envolvente de una escena: entra en `entra` s y sale en `sale` s. */
export function ventana(t, t0, t1, entra = 0.3, sale = 0.3) {
  return Math.min(suave(t, t0, t0 + entra), 1 - suave(t, t1 - sale, t1));
}
