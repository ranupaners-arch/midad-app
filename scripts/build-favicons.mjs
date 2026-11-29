// Membuat favicon dari ubin SVG (design-system/assets/logo/midad-favicon-tile.svg): PNG 16/32/48 transparan di sudut, favicon.ico (16/32/48, PNG di dalam ICO),
// lalu menyalinnya ke app/public. Jambul emas di salinan favicon sudah dicerahkan (#F6D683, 3,87:1 terhadap teal) supaya tidak melebur di 16 px;
// logo utama (midad-symbol*.svg, midad-app-icon*.svg) tidak diubah.
// Pakai: node scripts/build-favicons.mjs   (butuh Playwright + Chromium/Edge: PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH bila perlu)
import { chromium } from '@playwright/test';
import { copyFileSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const logo = 'design-system/assets/logo', web = join(logo, 'web'), pub = 'app/public', sizes = [16, 32, 48];
const svg = readFileSync(join(logo, 'midad-favicon-tile.svg'), 'utf8');
const browser = await chromium.launch(process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH ? { executablePath: process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH } : {});
const png = {};
for (const n of sizes) {
  const page = await browser.newPage({ viewport: { width: n, height: n }, deviceScaleFactor: 1 });
  await page.setContent(`<body style="margin:0;background:transparent"><img width="${n}" height="${n}" style="display:block" src="data:image/svg+xml;base64,${Buffer.from(svg).toString('base64')}">`);
  await page.waitForFunction(() => document.images[0].complete);
  png[n] = await page.screenshot({ omitBackground: true, clip: { x: 0, y: 0, width: n, height: n } });
  await page.close();
  writeFileSync(join(web, `favicon-${n}.png`), png[n]);
}
await browser.close();
// ICO: kepala 6 byte + 16 byte per gambar + data PNG
const head = Buffer.alloc(6); head.writeUInt16LE(1, 2); head.writeUInt16LE(sizes.length, 4);
let offset = 6 + 16 * sizes.length; const dir = [], data = [];
for (const n of sizes) {
  const e = Buffer.alloc(16); e[0] = n; e[1] = n; e.writeUInt16LE(1, 4); e.writeUInt16LE(32, 6); e.writeUInt32LE(png[n].length, 8); e.writeUInt32LE(offset, 12);
  dir.push(e); data.push(png[n]); offset += png[n].length;
}
writeFileSync(join(web, 'favicon.ico'), Buffer.concat([head, ...dir, ...data]));
for (const [from, to] of [['favicon.ico', 'favicon.ico'], ['favicon-16.png', 'favicon-16.png'], ['favicon-32.png', 'favicon-32.png']]) copyFileSync(join(web, from), join(pub, to));
writeFileSync(join(web, 'favicon.svg'), svg); writeFileSync(join(pub, 'favicon.svg'), svg);
console.log('favicon: 16/32/48 PNG, favicon.ico, favicon.svg ditulis ke', web, 'dan', pub);
