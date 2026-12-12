// Construye la cadena de filtros drawtext de ffmpeg a partir de bloques de texto
// declarativos. Cada línea es su propio drawtext, centrada de forma independiente,
// con entrada y salida por alfa. El texto va en archivos para no pelearse con el
// escapado del filtergraph (acentos, signos de apertura, comas, dos puntos).
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

/**
 * bloques: { t0, t1, lineas:[], tamano, y, color, interlinea, entra, sale, x, borde }
 * Un bloque con `contador` { expr, sufijo } pinta un número animado:
 * expr es una expresión de ffmpeg evaluada por frame.
 */
export function construirRotulos(bloques, fuente) {
  const dir = mkdtempSync(join(tmpdir(), 'historias-texto-'));
  const filtros = [];
  let n = 0;
  for (const b of bloques) {
    const entra = b.entra ?? 0.25;
    const sale = b.sale ?? 0.22;
    const tam = b.tamano;
    const interlinea = b.interlinea ?? Math.round(tam * 1.25);
    const color = b.color ?? 'white';
    const borde = b.borde ?? Math.max(2, Math.round(tam * 0.045));
    // Fuera de [t0, t1] uno de los dos términos es negativo, así que el max lo apaga.
    const alpha = `max(0\\,min(1\\,min((t-${b.t0.toFixed(3)})/${entra}\\,(${b.t1.toFixed(3)}-t)/${sale})))`;
    const lineas = b.contador ? [null] : b.lineas;
    lineas.forEach((linea, i) => {
      const archivo = join(dir, `t${n++}.txt`);
      writeFileSync(archivo, b.contador ? `%{eif:${b.contador.expr}:d}` : linea, 'utf8');
      const y = Math.round(b.y + i * interlinea);
      const x = b.x === undefined || b.x === 'centro' ? '(w-text_w)/2' : `${Math.round(b.x)}-text_w/2`;
      filtros.push(
        [
          `drawtext=textfile='${archivo}'`,
          b.contador ? 'expansion=normal' : 'expansion=none',
          `fontfile='${fuente}'`,
          `fontsize=${tam}`,
          `fontcolor=${color}`,
          `borderw=${borde}`,
          'bordercolor=black@0.55',
          `x=${x}`,
          `y=${y}`,
          `alpha='${alpha}'`,
        ].join(':'),
      );
    });
  }
  return { filtro: filtros.join(','), limpiar: () => rmSync(dir, { recursive: true, force: true }) };
}
