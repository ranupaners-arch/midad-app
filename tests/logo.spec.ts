import { expect, test } from '@playwright/test';
import type { Page } from '@playwright/test';
import { readFileSync } from 'node:fs';
import { createProfile, STORAGE_KEY } from '../app/src/domain/progress';

// Logo Hudhud ض: ikon/favicon terpasang, tautan di head, simbol (bukan lockup Arab) di bilah atas HP dan layar sambutan, warna terang/gelap.
const png = (f: string) => { const b = readFileSync(f); return { w: b.readUInt32BE(16), h: b.readUInt32BE(20), sig: b.subarray(1, 4).toString() }; };
const lum = (hex: string) => { const c = [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16) / 255).map(v => v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4); return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]; };
const ratio = (a: string, b: string) => { const [hi, lo] = [lum(a), lum(b)].sort((p, q) => q - p); return (hi + 0.05) / (lo + 0.05); };

test('berkas ikon: ukuran PNG sesuai manifest dan favicon 16/32 + ICO berisi 16/32/48', () => {
  for (const [f, n] of [['icon-192.png', 192], ['icon-512.png', 512], ['icon-maskable-512.png', 512], ['apple-touch-icon.png', 180], ['favicon-16.png', 16], ['favicon-32.png', 32]] as const) {
    const p = png(`app/public/${f}`); expect([p.sig, p.w, p.h], f).toEqual(['PNG', n, n]);
  }
  const ico = readFileSync('app/public/favicon.ico');
  expect(ico.readUInt16LE(2)).toBe(1); expect(ico.readUInt16LE(4)).toBe(3);
  expect([0, 1, 2].map(i => ico[6 + i * 16])).toEqual([16, 32, 48]);
  for (const f of ['favicon.svg', 'icon.svg', 'icon-maskable.svg']) expect(readFileSync(`app/public/${f}`, 'utf8'), f).toContain('<svg');
});

test('jambul favicon dicerahkan (>= 3,8:1 terhadap teal) hanya di salinan favicon; logo utama tidak berubah', () => {
  const tile = readFileSync('design-system/assets/logo/midad-favicon-tile.svg', 'utf8');
  const crest = tile.match(/fill="(#[0-9A-Fa-f]{6})"[^>]*rotate/)![1], teal = tile.match(/<rect[^>]*fill="(#[0-9A-Fa-f]{6})"/)![1];
  expect(ratio(crest, teal)).toBeGreaterThanOrEqual(3.8);
  expect(readFileSync('app/public/favicon.svg', 'utf8')).toBe(tile);
  expect(readFileSync('design-system/assets/logo/midad-symbol.svg', 'utf8')).toContain('#B5871A');   // master tidak diubah
  expect(readFileSync('design-system/assets/logo/midad-app-icon.svg', 'utf8')).toContain('#E9B949');
});

test('index.html dan manifest menunjuk ikon yang ada; judul tab tetap «مِدَاد»', () => {
  const html = readFileSync('app/index.html', 'utf8');
  for (const href of ['/favicon.ico', '/favicon.svg', '/favicon-32.png', '/favicon-16.png', '/apple-touch-icon.png']) {
    expect(html, href).toContain(`href="${href}"`); expect(() => readFileSync(`app/public${href}`), href).not.toThrow();
  }
  expect(html).toMatch(/<title>مِدَاد/);
  const config = readFileSync('vite.config.ts', 'utf8');
  for (const f of ['favicon.svg', 'favicon.ico', 'favicon-16.png', 'favicon-32.png', 'icon-maskable-512.png']) expect(config, f).toContain(`'${f}'`);
  expect(config).toContain("name: 'مِدَاد — Midad'");
});

test('aplikasi tidak memakai lockup horizontal Arab (ض tepat di kanan «مداد» terbaca «ضمداد»)', () => {
  const src = ['app/src/App.tsx', 'app/src/ui/Icon.tsx', 'app/src/screens/Welcome.tsx'].map(f => readFileSync(f, 'utf8')).join('\n');
  expect(src).not.toMatch(/midad-horizontal-ar|horizontal-ar/);
});

async function open(page: Page, w: number, h: number, scheme: 'light' | 'dark', welcome = false) {
  await page.emulateMedia({ colorScheme: scheme });
  const profile = { ...createProfile(), onboarded: !welcome, curriculum: 'shaharil', translation: false, language: 'id' };
  await page.addInitScript(({ key, value }) => { if (!localStorage.getItem(key)) localStorage.setItem(key, JSON.stringify(value)); }, { key: STORAGE_KEY, value: profile });
  await page.setViewportSize({ width: w, height: h });
  await page.goto(welcome ? '/#/welcome' : '/#/');
  await expect(page.locator(welcome ? '.welcome-header .logo' : '.topbar .mobile-logo .hudhud')).toBeVisible();
}
const fillOf = (page: Page, sel: string) => page.locator(sel).first().evaluate(el => getComputedStyle(el).fill);

for (const [w, h] of [[320, 568], [360, 740], [375, 812]] as const) for (const scheme of ['light', 'dark'] as const) test(`bilah atas HP ${w}x${h} (${scheme}): simbol Hudhud saja 48-96 px, tanpa kata «MIDAD» dan tanpa ض menempel pada kata; tap >= 44x44; warna terang teal+emas tua, gelap krem+emas`, async ({ page }) => {
  await open(page, w, h, scheme);
  const link = page.locator('.topbar .mobile-logo'), mark = link.locator('.hudhud');
  await expect(link.locator('.logo-word')).toHaveCount(0);
  await expect(link).toHaveAttribute('aria-label', 'مِدَاد');
  const m = await mark.evaluate(el => { const r = el.getBoundingClientRect(); return { w: r.width, h: r.height }; }), l = await link.evaluate(el => { const r = el.getBoundingClientRect(); return { w: r.width, h: r.height }; });
  expect(m.w).toBeGreaterThanOrEqual(48); expect(m.w).toBeLessThanOrEqual(96); expect(l.w).toBeGreaterThanOrEqual(44); expect(l.h).toBeGreaterThanOrEqual(44);
  expect(await fillOf(page, '.topbar .mobile-logo .hudhud-body')).toBe(scheme === 'dark' ? 'rgb(251, 246, 236)' : 'rgb(15, 118, 110)');
  expect(await fillOf(page, '.topbar .mobile-logo .hudhud-crest')).toBe(scheme === 'dark' ? 'rgb(233, 185, 73)' : 'rgb(181, 135, 26)');
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
});

for (const [w, h] of [[320, 568], [360, 640], [360, 740], [375, 667]] as const) for (const scheme of ['light', 'dark'] as const) test(`layar sambutan ${w}x${h} (${scheme}): logo bertumpuk >= 96 px lebar (layar pendek: simbol saja >= 80 px), tidak menimpa langkah onboarding, tanpa gulir`, async ({ page }) => {
  await open(page, w, h, scheme, true);
  const logo = page.locator('.welcome-header .logo');
  const box = (sel: string) => page.locator(sel).first().evaluate(el => { const r = el.getBoundingClientRect(); return { l: r.left, r: r.right, t: r.top, b: r.bottom, w: r.width }; });
  const mark = await box('.welcome-header .logo .hudhud'), steps = await box('.onboarding-step'), lg = await box('.welcome-header .logo');
  if (h > 659) {
    const word = await box('.welcome-header .logo-word');
    expect(mark.b, 'simbol di atas kata').toBeLessThanOrEqual(word.t + 4);
    expect(Math.max(mark.w, word.w), 'lebar lockup bertumpuk >= 96 px (minimum PANDUAN-LOGO)').toBeGreaterThanOrEqual(96);
    expect(await logo.locator('.logo-latin').evaluate(el => parseFloat(getComputedStyle(el).fontSize)), 'huruf Latin >= 12 px').toBeGreaterThanOrEqual(12);
  } else {
    expect(mark.w, 'layar pendek: simbol saja, tetap >= 80 px').toBeGreaterThanOrEqual(80);
    await expect(logo.locator('.logo-word')).toHaveText(/مِدَاد/);   // kata tetap ada untuk pembaca layar
  }
  expect(Math.min(lg.l, lg.r) - steps.r, 'logo tidak menimpa/menyempitkan langkah onboarding').toBeGreaterThanOrEqual(8);
  expect(lg.r, 'logo di dalam layar').toBeLessThanOrEqual(w);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  expect(await page.evaluate(() => document.documentElement.scrollHeight <= innerHeight + 1), 'sambutan tidak menggulir vertikal').toBe(true);
});
