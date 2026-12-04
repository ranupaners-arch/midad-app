// Membuat public/og/midad.png (1200×630) untuk pratinjau tautan di media sosial dan hasil pencarian.
// Dijalankan manual bila tampilan berubah: `npm --prefix landing run build:og` (butuh Chrome/Chromium; atur CHROME bila perlu).
// Hasilnya di-commit supaya build biasa tidak bergantung pada Chrome.
import { execFileSync } from 'node:child_process';
import { mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const landing = fileURLToPath(new URL('../', import.meta.url));
const root = join(landing, '..');
const font = (pkg, file) => pathToFileURL(join(root, 'node_modules/@fontsource', pkg, 'files', file)).href;
const hudhud = readFileSync(join(root, 'design-system/assets/maskot/hudhud.svg'), 'utf8');

const html = `<!doctype html><meta charset="utf-8"><style>
@font-face{font-family:N;font-weight:800;src:url(${font('nunito', 'nunito-latin-800-normal.woff2')})}
@font-face{font-family:N;font-weight:700;src:url(${font('nunito', 'nunito-latin-700-normal.woff2')})}
@font-face{font-family:A;font-weight:700;src:url(${font('ibm-plex-sans-arabic', 'ibm-plex-sans-arabic-arabic-700-normal.woff2')})}
*{box-sizing:border-box;margin:0}
body{width:1200px;height:630px;overflow:hidden;background:#0f766e;color:#fff;font-family:N,sans-serif;position:relative}
.glow{position:absolute;right:-120px;top:-80px;width:760px;height:760px;border-radius:50%;background:#0b5a54}
.art{position:absolute;right:70px;top:90px;width:440px;height:440px}
.art svg{width:100%;height:100%}
.txt{position:absolute;left:84px;top:0;bottom:0;display:flex;flex-direction:column;justify-content:center;gap:10px;width:640px}
.name{font-size:156px;font-weight:800;line-height:1;letter-spacing:-2px}
.ar{align-self:flex-start;font-family:A,sans-serif;font-weight:700;font-size:92px;line-height:1.3;color:#e9b949}
.tag{font-size:40px;font-weight:700;margin-top:14px}
.langs{font-size:26px;font-weight:700;opacity:.8;margin-top:6px}
.langs span[lang=ar]{font-family:A,sans-serif}
</style>
<div class="glow"></div><div class="art">${hudhud}</div>
<div class="txt"><div class="name">Midad</div><div class="ar" dir="rtl" lang="ar">مِداد</div>
<div class="tag">Learn Arabic, drop by drop.</div>
<div class="langs">Belajar bahasa Arab · <span lang="ar">تعلّم العربية</span></div></div>`;

const dir = mkdtempSync(join(tmpdir(), 'midad-og-'));
const page = join(dir, 'og.html');
writeFileSync(page, html);
execFileSync(process.env.CHROME ?? 'google-chrome', [
  '--headless=new', '--no-sandbox', '--disable-gpu', '--hide-scrollbars', '--force-device-scale-factor=1',
  '--window-size=1200,630', `--screenshot=${join(landing, 'public/og/midad.png')}`, '--virtual-time-budget=3000', pathToFileURL(page).href,
], { stdio: 'inherit' });
console.log('landing: public/og/midad.png dibuat');
