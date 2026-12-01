// Membuat seluruh ikon aplikasi dan favicon dari master kepala Hudhud.
// Pakai: node scripts/build-favicons.mjs (Chromium/Playwright, tanpa mengubah logo di dalam UI).
import { chromium } from '@playwright/test';
import { copyFileSync, mkdirSync, existsSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const logo = 'design-system/assets/logo', web = join(logo, 'web'), pub = 'app/public';
const app = readFileSync(join(logo, 'midad-app-icon.svg'), 'utf8');
const maskable = readFileSync(join(logo, 'midad-app-icon-maskable.svg'), 'utf8');
// Favicon memakai kepala yang sama, dengan jambul terang agar terbaca pada 16 px.
const favicon = app.replaceAll('#E9B949', '#F6D683');
// iOS memberi bentuk sudutnya sendiri; latar ikon Apple penuh tanpa sudut transparan.
const apple = app.replace(' rx="56"', '');
writeFileSync(join(logo, 'midad-favicon-tile.svg'), favicon);
copyFileSync(join(logo, 'midad-app-icon.svg'), join(pub, 'icon.svg'));
copyFileSync(join(logo, 'midad-app-icon-maskable.svg'), join(pub, 'icon-maskable.svg'));
writeFileSync(join(web, 'favicon.svg'), favicon);
writeFileSync(join(pub, 'favicon.svg'), favicon);

const executablePath = process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH ?? (existsSync('/usr/bin/chromium') ? '/usr/bin/chromium' : undefined);
const browser = await chromium.launch({ executablePath, headless: true });
const png = {};
async function render(svg, size) {
  const page = await browser.newPage({ viewport: { width: size, height: size }, deviceScaleFactor: 1 });
  try {
    await page.setContent(`<body style="margin:0;background:transparent"><img width="${size}" height="${size}" style="display:block" src="data:image/svg+xml;base64,${Buffer.from(svg).toString('base64')}">`);
    await page.waitForFunction(() => document.images[0].complete && document.images[0].naturalWidth > 0);
    return await page.screenshot({ omitBackground: true, clip: { x: 0, y: 0, width: size, height: size } });
  } finally { await page.close(); }
}
try {
  for (const [svg, size, file, appFile = file] of [
    [app, 192, 'icon-192.png'], [app, 512, 'icon-512.png'],
    [maskable, 512, 'maskable-512.png', 'icon-maskable-512.png'],
    [apple, 180, 'apple-touch-icon.png'],
  ]) {
    const data = await render(svg, size);
    writeFileSync(join(web, file), data); writeFileSync(join(pub, appFile), data);
  }
  for (const size of [16, 32, 48]) {
    png[size] = await render(favicon, size);
    writeFileSync(join(web, `favicon-${size}.png`), png[size]);
    if (size !== 48) writeFileSync(join(pub, `favicon-${size}.png`), png[size]);
  }
} finally { await browser.close(); }

// ICO berisi PNG 16/32/48 dari master yang sama.
const sizes = [16, 32, 48], head = Buffer.alloc(6), dir = [], data = [];
head.writeUInt16LE(1, 2); head.writeUInt16LE(sizes.length, 4);
let offset = 6 + 16 * sizes.length;
for (const size of sizes) {
  const entry = Buffer.alloc(16); entry[0] = size; entry[1] = size;
  entry.writeUInt16LE(1, 4); entry.writeUInt16LE(32, 6);
  entry.writeUInt32LE(png[size].length, 8); entry.writeUInt32LE(offset, 12);
  dir.push(entry); data.push(png[size]); offset += png[size].length;
}
const ico = Buffer.concat([head, ...dir, ...data]);
writeFileSync(join(web, 'favicon.ico'), ico); writeFileSync(join(pub, 'favicon.ico'), ico);
console.log('Ikon kepala Hudhud: PWA 192/512, maskable 512, Apple 180, favicon SVG/ICO/PNG 16/32/48 tersinkron.');

// Landing dan aplikasi memakai ekspor ikon yang sama.
mkdirSync('landing/public', { recursive: true });
for (const file of ['icon.svg', 'icon-192.png', 'icon-512.png', 'apple-touch-icon.png']) {
  copyFileSync(join(pub, file), join('landing/public', file));
}
