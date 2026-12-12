// Resolución de la fuente de los rótulos. No cablear una ruta de distro concreta,
// o el render falla en macOS u otra distro. DejaVu Sans está registrada en
// docs/licenses-manifest.yaml; se usa la del sistema, no se redistribuye.
import { spawnSync } from 'node:child_process';
import { existsSync } from 'node:fs';

export function resolverFuente() {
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
