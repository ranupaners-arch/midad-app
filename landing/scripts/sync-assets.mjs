// Menyalin aset dari design-system (sumber kebenaran) ke landing. Hasil salinan tidak di-commit.
import { cpSync, mkdirSync, copyFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { join } from 'node:path';

const root = fileURLToPath(new URL('../../', import.meta.url));
const ds = join(root, 'design-system');
const out = fileURLToPath(new URL('../', import.meta.url));

mkdirSync(join(out, 'public/img/maskot'), { recursive: true });
mkdirSync(join(out, 'src/styles'), { recursive: true });
cpSync(join(ds, 'assets/maskot/png'), join(out, 'public/img/maskot'), { recursive: true });
for (const f of ['icon.svg', 'icon-192.png', 'icon-512.png', 'apple-touch-icon.png']) {
  copyFileSync(join(root, 'app/public', f), join(out, 'public', f));
}
copyFileSync(join(ds, 'tokens.css'), join(out, 'src/styles/tokens.css'));
console.log('landing: aset disinkronkan dari design-system');
