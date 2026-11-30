// Menyalin aset dari design-system (sumber kebenaran) ke landing. Hasil salinan tidak di-commit.
import { mkdirSync, copyFileSync, readdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { join } from 'node:path';

const root = fileURLToPath(new URL('../../', import.meta.url));
const ds = join(root, 'design-system');
const out = fileURLToPath(new URL('../', import.meta.url));

mkdirSync(join(out, 'public/img/maskot'), { recursive: true });
mkdirSync(join(out, 'src/styles'), { recursive: true });
// Maskot di halaman memakai SVG; hudhud.png hanya untuk og:image (platform berbagi tautan tidak mendukung SVG).
for (const f of readdirSync(join(ds, 'assets/maskot')).filter(f => f.endsWith('.svg'))) copyFileSync(join(ds, 'assets/maskot', f), join(out, 'public/img/maskot', f));
copyFileSync(join(ds, 'assets/maskot/png/hudhud.png'), join(out, 'public/img/maskot/hudhud.png'));
for (const f of ['icon.svg', 'icon-192.png', 'icon-512.png', 'apple-touch-icon.png']) {
  copyFileSync(join(root, 'app/public', f), join(out, 'public', f));
}
copyFileSync(join(ds, 'tokens.css'), join(out, 'src/styles/tokens.css'));
console.log('landing: aset disinkronkan dari design-system');
