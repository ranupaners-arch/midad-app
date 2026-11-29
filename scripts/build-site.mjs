// Menyusun dist/site/: landing di "/" dan aplikasi di "/app/". Jalankan setelah build aplikasi dan landing.
import { cpSync, rmSync, existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { join } from 'node:path';

const dist = fileURLToPath(new URL('../dist/', import.meta.url));
const site = join(dist, 'site');
for (const d of ['landing', 'app']) {
  if (!existsSync(join(dist, d))) { console.error(`dist/${d} belum ada. Jalankan build dulu.`); process.exit(1); }
}
rmSync(site, { recursive: true, force: true });
cpSync(join(dist, 'landing'), site, { recursive: true });
cpSync(join(dist, 'app'), join(site, 'app'), { recursive: true });
console.log('dist/site siap di-deploy');
