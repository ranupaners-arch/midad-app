#!/usr/bin/env node
// Merender landing/og/template.html menjadi public/og/midad.png (1200×630).
// Dijalankan manual: `npm --prefix landing run og` (butuh Chrome/Chromium atau Playwright; atur CHROME bila perlu).
// Hasilnya di-commit supaya build biasa tidak bergantung pada browser.
import { execFileSync } from 'node:child_process';
import { existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const ogDir = dirname(fileURLToPath(import.meta.url));
const landing = join(ogDir, '..');
const template = join(ogDir, 'template.html');
const out = join(landing, 'public/og/midad.png');
const WIDTH = 1200;
const HEIGHT = 630;
const debug = process.argv.includes('--debug');

function assertFonts() {
  const font = join(landing, 'node_modules/@fontsource/nunito/800.css');
  if (!existsSync(font)) {
    throw new Error('Font Nunito belum ada. Jalankan `npm --prefix landing ci` lalu ulangi `npm --prefix landing run og`.');
  }
}

function chromeBin() {
  if (process.env.CHROME) return process.env.CHROME;
  for (const bin of ['google-chrome', 'chromium', 'chromium-browser']) {
    try {
      execFileSync('sh', ['-c', `command -v ${bin}`], { stdio: 'pipe' });
      return bin;
    } catch { /* coba biner berikutnya */ }
  }
  return 'google-chrome';
}

async function renderWithPlaywright(url) {
  const { chromium } = await import('playwright');
  const executablePath = process.env.CHROME || undefined;
  const browser = await chromium.launch({
    ...(executablePath ? { executablePath } : { channel: 'chrome' }),
    args: ['--no-sandbox', '--disable-gpu', '--hide-scrollbars'],
  });
  try {
    const page = await browser.newPage({ viewport: { width: WIDTH, height: HEIGHT }, deviceScaleFactor: 1 });
    await page.goto(url, { waitUntil: 'networkidle' });
    if (debug) await page.evaluate(() => document.body.classList.add('debug'));
    await page.evaluate(() => document.fonts.ready);
    await page.evaluate(() => Promise.all([...document.images].map((img) => (
      img.complete && img.naturalWidth ? null : new Promise((res) => { img.onload = img.onerror = res; })
    ))));
    await page.screenshot({
      path: out,
      type: 'png',
      omitBackground: false,
      clip: { x: 0, y: 0, width: WIDTH, height: HEIGHT },
    });
  } finally {
    await browser.close();
  }
}

function renderWithChrome(url) {
  const args = [
    '--headless=new', '--no-sandbox', '--disable-gpu', '--hide-scrollbars',
    '--force-device-scale-factor=1', `--window-size=${WIDTH},${HEIGHT}`,
    `--screenshot=${out}`, '--virtual-time-budget=4000',
  ];
  // Chrome tidak punya flag class=debug; untuk --debug tetap pakai Playwright bila ada.
  execFileSync(chromeBin(), [...args, url], { stdio: 'inherit' });
}

async function render() {
  assertFonts();
  if (!existsSync(template)) throw new Error(`Template tidak ketemu: ${template}`);
  const url = pathToFileURL(template).href;
  let used = 'chrome';
  let playwright;
  try {
    playwright = await import('playwright');
  } catch {
    playwright = null;
  }
  if (playwright) {
    try {
      await renderWithPlaywright(url);
      used = 'playwright';
    } catch (err) {
      if (debug) {
        throw new Error(`Playwright gagal saat --debug: ${err instanceof Error ? err.message : err}`);
      }
      console.warn(`landing/og: Playwright gagal (${err instanceof Error ? err.message : err}). Jatuh ke Chrome.`);
      renderWithChrome(url);
    }
  } else {
    if (debug) throw new Error('Playwright belum terpasang. Untuk --debug, pasang playwright di akar repo atau atur CHROME.');
    renderWithChrome(url);
  }
  console.log(`landing: public/og/midad.png dibuat (${used})`);
}

await render();
