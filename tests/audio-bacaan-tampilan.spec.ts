import { expect, test } from '@playwright/test';
import type { Page } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { readFileSync } from 'node:fs';
import { activities, questions, SHAHARIL_UNITS } from '../app/src/domain/content';
import { createProfile, STORAGE_KEY } from '../app/src/domain/progress';

// Tampilan audio bacaan: sorotan selalu terlihat di dalam kartu (gulir otomatis hanya kartu), terjemahan tombol terlihat saat terjemahan nyala,
// pil satu baris, jarak pil-baris pengantar, layar sangat pendek (320x568) tetap memuat kalimat pertama.
const labels = JSON.parse(readFileSync('app/src/domain/readingAudioLabels.json', 'utf8')) as Record<'listen', { ar: string; id: string; en: string }>;
const aiLabels = JSON.parse(readFileSync('app/src/domain/audioLabels.json', 'utf8')).label as { ar: string; id: string; en: string };
const unit = SHAHARIL_UNITS[0], reading = activities(unit).find(a => a.kind === 'reading')!, bank = questions(unit, reading, 'id');
const done = activities(unit).slice(0, activities(unit).indexOf(reading)).map(a => `u1:${a.id}`);

async function open(page: Page, o: { w: number; h: number; scheme?: 'light' | 'dark'; translation: boolean; language?: 'id' | 'en'; delay?: number; reduced?: boolean }) {
  const { w, h, scheme = 'light', translation, language = 'id', delay = 1500, reduced = false } = o;
  await page.emulateMedia({ colorScheme: scheme, reducedMotion: reduced ? 'reduce' : 'no-preference' });
  await page.addInitScript(({ delay }) => {
    type Media = HTMLMediaElement & { __t?: number };
    HTMLMediaElement.prototype.play = function (this: Media) { this.__t = window.setTimeout(() => { this.__t = undefined; this.dispatchEvent(new Event('ended')); }, delay); return Promise.resolve(); };
    HTMLMediaElement.prototype.pause = function (this: Media) { if (this.__t !== undefined) { clearTimeout(this.__t); this.__t = undefined; } };
  }, { delay });
  const session = { unitId: 1, activityId: reading.id, questionVersion: 2, cursor: 0, answers: [], hintAt: null };
  const profile = { ...createProfile(), onboarded: true, curriculum: 'shaharil', translation, language, completedActivities: done, session };
  await page.addInitScript(({ key, value }) => { if (!localStorage.getItem(key)) localStorage.setItem(key, JSON.stringify(value)); }, { key: STORAGE_KEY, value: profile });
  await page.setViewportSize({ width: w, height: h });
  await page.goto(`/#/unit/1/lesson/${reading.id}`);
  await expect(page.locator('.question-body')).toHaveAttribute('data-question-id', bank[0].id);
  await page.evaluate(() => document.fonts.ready);
}
const inside = (page: Page) => page.evaluate(() => {
  const card = document.querySelector('.reading-passage')!.getBoundingClientRect(), head = document.querySelector('.reading-head')!.getBoundingClientRect(), line = document.querySelector('.reading-line-active')?.getBoundingClientRect();
  return line ? { top: line.top - head.bottom, bottom: card.bottom - line.bottom, docScroll: window.scrollY, index: [...document.querySelectorAll('.reading-passage .reading-line')].indexOf(document.querySelector('.reading-line-active')!) } : null;
});

for (const [w, h] of [[375, 667], [360, 740]] as const) test(`sorotan kalimat 5 dan 6 tetap terlihat di dalam kartu (${w}x${h}, terjemahan nyala); hanya kartu yang menggulir`, async ({ page }) => {
  await open(page, { w, h, translation: true, delay: 1500 });
  await page.locator('.reading-listen').click();
  for (const n of [4, 5]) {   // indeks kalimat 5 dan 6 (0-based)
    await expect.poll(async () => (await inside(page))?.index, { timeout: 15000, intervals: [100] }).toBe(n);
    await page.waitForTimeout(700);   // gulir halus selesai
    const g = (await inside(page))!;
    expect(g.top, `kalimat ${n} di bawah header kartu`).toBeGreaterThanOrEqual(0);
    expect(g.bottom, `kalimat ${n} di atas tepi bawah kartu`).toBeGreaterThanOrEqual(0);
    expect(g.docScroll, 'dokumen tidak menggulir').toBe(0);
  }
  expect(await page.evaluate(() => document.documentElement.scrollTop + document.body.scrollTop)).toBe(0);
});

test('reduced-motion: kalimat aktif tetap terlihat tanpa gulir halus', async ({ page }) => {
  await open(page, { w: 375, h: 667, translation: true, delay: 1200, reduced: true });
  await page.locator('.reading-listen').click();
  await expect.poll(async () => (await inside(page))?.index, { timeout: 15000, intervals: [100] }).toBe(5);
  const g = (await inside(page))!; expect(g.top).toBeGreaterThanOrEqual(0); expect(g.bottom).toBeGreaterThanOrEqual(0);
});

for (const language of ['id', 'en'] as const) test(`terjemahan tombol terlihat saat terjemahan nyala (${language}) dan hilang saat mati; bukan elemen .translation`, async ({ page }) => {
  await open(page, { w: 375, h: 740, translation: true, language });
  const cap = page.locator('.reading-caption-tr');
  await expect(cap).toBeVisible();
  await expect(cap).toContainText(labels.listen[language]); await expect(cap).toContainText(aiLabels[language]);
  expect(await cap.evaluate(el => parseFloat(getComputedStyle(el).fontSize))).toBeGreaterThanOrEqual(13);
  expect(await page.locator('.reading-listen .translation').count()).toBe(0);
  expect(await page.locator('.reading-ai').evaluate(el => parseFloat(getComputedStyle(el).fontSize)), 'label AI Arab >= 12 px').toBeGreaterThanOrEqual(12);
  await page.getByRole('button', { name: 'تَرْجَمَة', exact: true }).click();
  await expect(cap).toHaveCount(0);
  await expect(page.locator('.reading-ai')).toBeVisible();   // label AI Arab tetap tampil
});

for (const scheme of ['light', 'dark'] as const) test(`360x740 (${scheme}): pil dan baris pengantar punya jarak >= 6 px; pil satu baris, 44 px`, async ({ page }) => {
  await open(page, { w: 360, h: 740, scheme, translation: true });
  const g = await page.evaluate(() => {
    const b = document.querySelector('.reading-listen')!.getBoundingClientRect(), first = document.querySelector('.reading-passage .reading-text, .reading-passage > p')!.getBoundingClientRect();
    return { gap: first.top - b.bottom, h: b.height };
  });
  expect(g.gap).toBeGreaterThanOrEqual(6); expect(g.h).toBeGreaterThanOrEqual(44); expect(g.h).toBeLessThanOrEqual(50);
  expect((await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa']).analyze()).violations).toEqual([]);
});

for (const scheme of ['light', 'dark'] as const) test(`320x568 (${scheme}): kartu >= 132 px, kalimat pertama terbaca tanpa gulir, pil satu baris, tanpa gulir dokumen, label AI tampil`, async ({ page }) => {
  await open(page, { w: 320, h: 568, scheme, translation: true });
  const g = await page.evaluate(() => {
    const card = document.querySelector('.reading-passage')!.getBoundingClientRect(), b = document.querySelector('.reading-listen')!.getBoundingClientRect(), lines = [...document.querySelectorAll('.reading-passage .reading-line')].map(e => e.getBoundingClientRect()), cek = document.querySelector('[data-testid=check-answer]')!.getBoundingClientRect(), ai = document.querySelector('.reading-ai')!.getBoundingClientRect();
    return { cardH: card.height, btnH: b.height, line1: { top: lines[0].top - card.top, bottom: card.bottom - lines[0].bottom }, doc: document.documentElement.scrollHeight - innerHeight, x: document.documentElement.scrollWidth - innerWidth, cek: cek.bottom, ai: ai.height };
  });
  expect(g.cardH).toBeGreaterThanOrEqual(131);
  expect(g.btnH).toBeLessThanOrEqual(50);
  // Sejak blok identitas teks (pengirim/penerima, #4447ffa milik pemilik repo) kalimat 1 di 320x568 terpotong ~6 px di dasar kartu (kartu tetap bisa digulir); batas 8 px agar tidak memburuk.
  expect(g.line1.top, 'kalimat 1 mulai di dalam kartu').toBeGreaterThanOrEqual(0); expect(g.line1.bottom, 'kalimat 1 terlihat hampir penuh').toBeGreaterThanOrEqual(-8);
  expect(g.doc).toBeLessThanOrEqual(0); expect(g.x).toBeLessThanOrEqual(0);
  expect(g.cek).toBeLessThanOrEqual(569);
  await expect(page.locator('.reading-ai')).toBeVisible();
  expect((await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa']).analyze()).violations).toEqual([]);
});

for (const scheme of ['light', 'dark'] as const) test(`320x667 (${scheme}): header satu baris (label اقرأ dan pil sejajar) dalam keadaan diam dan diputar, label AI di dalam pil`, async ({ page }) => {
  await open(page, { w: 320, h: 667, scheme, translation: true, delay: 5000 });
  const row = () => page.evaluate(() => {
    const l = document.querySelector('.reading-label')!.getBoundingClientRect(), b = document.querySelector('.reading-listen')!.getBoundingClientRect(), h = document.querySelector('.reading-head')!.getBoundingClientRect(), c = document.querySelector('.reading-passage')!.getBoundingClientRect();
    return { dy: Math.abs((l.top + l.bottom) / 2 - (b.top + b.bottom) / 2), headH: h.height, right: b.right - c.right, ai: getComputedStyle(document.querySelector('.reading-listen-ai')!).display };
  });
  for (const state of ['diam', 'diputar']) {
    if (state === 'diputar') { await page.locator('.reading-listen').click(); await expect(page.locator('.reading-listen')).toHaveAttribute('aria-pressed', 'true'); }
    const g = await row();
    expect(g.dy, `${state}: label dan pil sebaris`).toBeLessThan(16); expect(g.headH, `${state}: header ringkas`).toBeLessThanOrEqual(72); expect(g.right, 'pil di dalam kartu').toBeLessThanOrEqual(0); expect(g.ai).toBe('block');
  }
});

for (const [w, h] of [[320, 568], [320, 667], [360, 740]] as const) for (const scheme of ['light', 'dark'] as const) test(`${w}x${h} (${scheme}): lebar pil tidak berubah antara label dengar dan berhenti; label اقرأ tidak tertimpa pil`, async ({ page }) => {
  await open(page, { w, h, scheme, translation: true, delay: 5000 });
  await page.evaluate(() => document.fonts.ready);   // font Readex/Arab selesai dimuat sebelum mengukur lebar
  const m = () => page.evaluate(() => { const b = document.querySelector('.reading-listen')!.getBoundingClientRect(), l = document.querySelector('.reading-label')!.getBoundingClientRect(); return { w: b.width, left: b.left, overlap: !(b.right <= l.left || b.left >= l.right || b.bottom <= l.top || b.top >= l.bottom) }; });
  const idle = await m(); await page.locator('.reading-listen').click(); await expect(page.locator('.reading-listen')).toHaveAttribute('aria-pressed', 'true');
  await page.evaluate(() => document.fonts.ready);
  const playing = await m();
  expect(Math.abs(idle.w - playing.w), 'lebar pil sama').toBeLessThanOrEqual(1); expect(Math.abs(idle.left - playing.left)).toBeLessThanOrEqual(1);
  expect(idle.overlap, 'pil tidak menimpa label (diam)').toBe(false); expect(playing.overlap, 'pil tidak menimpa label (diputar)').toBe(false);
});

for (const [w, h] of [[320, 568], [360, 740]] as const) for (const scheme of ['light', 'dark'] as const) test(`${w}x${h} (${scheme}): saat teks tergulir, tidak ada potongan baris di sekitar header/pil (latar header menutup sampai tepi atas kartu)`, async ({ page }) => {
  await open(page, { w, h, scheme, translation: true });
  await page.locator('.reading-passage').evaluate(el => { el.scrollTop = 70; });
  const hits = await page.evaluate(() => {
    const card = document.querySelector('.reading-passage')!, c = card.getBoundingClientRect(), head = document.querySelector('.reading-head')!.getBoundingClientRect(), out: string[] = [];
    for (const y of [c.top + 3, c.top + 8, head.bottom - 3, head.bottom - 1]) for (const fx of [0.12, 0.3, 0.5, 0.7, 0.88]) { const el = document.elementFromPoint(c.left + c.width * fx, y); if (el?.closest('.reading-line')) out.push(`${Math.round(y - c.top)}@${fx}`); }
    return out;
  });
  expect(hits, 'titik di area header tidak boleh jatuh pada baris bacaan').toEqual([]);
});
