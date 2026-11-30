// Memeriksa hasil build (dist/app): bundel publik tidak boleh memuat catatan internal («_catatan») atau nama agen/proses internal.
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const dist = process.argv[2] ?? fileURLToPath(new URL('../dist/app/', import.meta.url));
const FORBIDDEN = /_catatan|Shaharil|Homuka|Pramabor|Wiljasin|Syamardi|OpenBot/;
const TEXT = /\.(js|css|html|json|webmanifest|txt|svg|map)$/;
const found = [];
const walk = dir => { for (const name of readdirSync(dir)) { const path = join(dir, name), info = statSync(path); if (info.isDirectory()) walk(path); else if (TEXT.test(name)) { const hit = FORBIDDEN.exec(readFileSync(path, 'utf8')); if (hit) found.push(`${path.slice(dist.length)}: «${hit[0]}»`); } } };
walk(dist);
if (found.length) { console.error('Bundel memuat catatan/nama internal:\n  ' + found.join('\n  ')); process.exit(1); }
console.log('Bundel bersih: tanpa «_catatan» dan nama agen/proses internal.');
