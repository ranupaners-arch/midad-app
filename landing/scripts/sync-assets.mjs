// Menyalin aset dari design-system (sumber kebenaran) ke landing. Hasil salinan tidak di-commit.
import { mkdirSync, copyFileSync, readdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { join } from 'node:path';
import { writeFileSync } from 'node:fs';
import { rideVehicle } from '../../design-system/assets/maskot/vehicles.mjs';

const root = fileURLToPath(new URL('../../', import.meta.url));
const ds = join(root, 'design-system');
const out = fileURLToPath(new URL('../', import.meta.url));

mkdirSync(join(out, 'public/img/maskot'), { recursive: true });
mkdirSync(join(out, 'src/styles'), { recursive: true });
// Maskot di halaman memakai SVG; hudhud.png tetap disalin untuk kebutuhan lain; gambar og:image dibuat dari landing/og/ ke public/og/midad.png (`npm --prefix landing run og`).
for (const f of readdirSync(join(ds, 'assets/maskot')).filter(f => f.endsWith('.svg'))) copyFileSync(join(ds, 'assets/maskot', f), join(out, 'public/img/maskot', f));
copyFileSync(join(ds, 'assets/maskot/png/hudhud.png'), join(out, 'public/img/maskot/hudhud.png'));
for (const f of ['icon.svg', 'icon-192.png', 'icon-512.png', 'apple-touch-icon.png', 'favicon.ico', 'favicon-32.png', 'favicon-16.png']) {
  copyFileSync(join(root, 'app/public', f), join(out, 'public', f));
}
copyFileSync(join(ds, 'tokens.css'), join(out, 'src/styles/tokens.css'));
// Pelajaran mini di landing memakai rekaman dan ilustrasi asli Wahdah 1 dari aplikasi.
mkdirSync(join(out, 'public/audio/w01'), { recursive: true });
mkdirSync(join(out, 'public/img/vocab'), { recursive: true });
mkdirSync(join(out, 'public/img/ikon'), { recursive: true });
for (const f of ['v01', 'v02', 'v03', 'v06', 'v11', 'h04', 'h05']) copyFileSync(join(root, 'app/src/assets/audio/w01', `${f}.mp3`), join(out, 'public/audio/w01', `${f}.mp3`));
for (const f of ['w1-v01', 'w1-v02', 'w1-v03']) copyFileSync(join(root, 'app/src/assets/vocab', `${f}.webp`), join(out, 'public/img/vocab', `${f}.webp`));
for (const f of ['look-badge', 'listen-badge', 'repeat-badge']) copyFileSync(join(ds, 'assets/ikon', `${f}.svg`), join(out, 'public/img/ikon', `${f}.svg`));
for (const f of ['book', 'journey', 'star', 'chest', 'compass']) copyFileSync(join(ds, 'assets/ikon/illustrated', `${f}.svg`), join(out, 'public/img/ikon', `${f}.svg`));
// Pengubah maskot di landing memakai mascot.js yang sama dengan aplikasi (global MidadMascot).
mkdirSync(join(out, 'public/js'), { recursive: true });
copyFileSync(join(ds, 'assets/maskot/mascot.js'), join(out, 'public/js/mascot.js'));
for (const f of ['lantern', 'dates']) copyFileSync(join(root, 'app/src/assets/icons', `${f}.webp`), join(out, 'public/img/ikon', `${f}.webp`));
// Kendaraan tiap etape Rihlah, ditumpangi Hudhud bawaan, digambar sekali menjadi SVG statis.
mkdirSync(join(out, 'public/img/rihlah'), { recursive: true });
for (const v of ['pinisi', 'jong', 'baghlah', 'boom', 'sambuk', 'qafilah', 'felucca', 'xebec']) writeFileSync(join(out, 'public/img/rihlah', `${v}.svg`), rideVehicle(v, { animal: 'hudhud' }));
console.log('landing: aset disinkronkan dari design-system');
