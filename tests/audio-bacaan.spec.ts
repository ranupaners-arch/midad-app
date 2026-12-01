import { expect, test } from '@playwright/test';
import type { Page } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { readFileSync } from 'node:fs';
import { activities, questions, SHAHARIL_UNITS } from '../app/src/domain/content';
import { createProfile, STORAGE_KEY } from '../app/src/domain/progress';

// Audio bacaan W1: satu tombol di kartu bacaan memutar r01 → r06 berurutan; berhenti bila gagal/ketuk lagi/pindah halaman; tanpa suara perangkat; tanpa narasi AI.
const labels = JSON.parse(readFileSync('app/src/domain/readingAudioLabels.json', 'utf8')) as Record<'listen' | 'listenAria' | 'stop' | 'error', { ar: string; id: string; en: string }>;
const unit = SHAHARIL_UNITS[0], reading = activities(unit).find(a => a.kind === 'reading')!, bank = questions(unit, reading, 'id');
const done = activities(unit).slice(0, activities(unit).indexOf(reading)).map(a => `u1:${a.id}`);
type W = { __ev: string[]; __spoken: number };

async function open(page: Page, o: { w?: number; h?: number; scheme?: 'light' | 'dark'; translation?: boolean; index?: number; failAt?: string; delay?: number } = {}) {
  const { w = 390, h = 780, scheme = 'light', translation = false, index = 0, failAt = '', delay = 120 } = o;
  await page.emulateMedia({ colorScheme: scheme });
  await page.addInitScript(({ failAt, delay }) => {
    // Pemutar palsu: tanpa bunyi; setiap klip "selesai" setelah delay ms; pause membatalkan penyelesaian.
    const win = window as unknown as W; win.__ev = []; win.__spoken = 0;
    type Media = HTMLMediaElement & { __t?: number };
    HTMLMediaElement.prototype.play = function (this: Media) {
      const name = (this.src.match(/\/(r\d\d)[^/]*\.mp3/) ?? [])[1] ?? this.src; win.__ev.push('play:' + name);
      if (failAt && name === failAt) return Promise.reject(new DOMException('klip gagal (uji)', 'NotSupportedError'));
      this.__t = window.setTimeout(() => { this.__t = undefined; this.dispatchEvent(new Event('ended')); }, delay);
      return Promise.resolve();
    };
    HTMLMediaElement.prototype.pause = function (this: Media) { win.__ev.push('pause'); if (this.__t !== undefined) { clearTimeout(this.__t); this.__t = undefined; } };
    if ('speechSynthesis' in window) { const speak = speechSynthesis.speak.bind(speechSynthesis); speechSynthesis.speak = u => { win.__spoken++; speak(u); }; }
  }, { failAt, delay });
  const session = { unitId: 1, activityId: reading.id, questionVersion: 2, cursor: index, answers: bank.slice(0, index).map(b => ({ questionId: b.id, correct: true, skipped: false, hinted: false })), hintAt: null };
  const profile = { ...createProfile(), onboarded: true, curriculum: 'shaharil', translation, language: 'id', completedActivities: done, session };
  await page.addInitScript(({ key, value }) => { if (!localStorage.getItem(key)) localStorage.setItem(key, JSON.stringify(value)); }, { key: STORAGE_KEY, value: profile });
  await page.setViewportSize({ width: w, height: h });
  await page.goto(`/#/unit/1/lesson/${reading.id}`);
  await expect(page.locator('.question-body')).toHaveAttribute('data-question-id', bank[index].id);
}
const events = (page: Page) => page.evaluate(() => (window as unknown as W).__ev);
const plays = async (page: Page) => (await events(page)).filter(e => e.startsWith('play:'));
const listen = (page: Page) => page.locator('.reading-listen');

test('kartu bacaan: satu tombol dengan nama aksesibel dari tim konten, tanpa narasi AI, tombol >= 44 px', async ({ page }) => {
  await open(page);
  await expect(listen(page)).toHaveCount(1);
  await expect(listen(page)).toHaveAttribute('aria-label', labels.listenAria.ar);
  await expect(listen(page)).toContainText(labels.listen.ar);
  await expect(page.locator('.reading-ai')).toHaveCount(0);
  await expect(listen(page)).not.toHaveAttribute('aria-describedby', 'reading-ai-note');
  const box = await listen(page).boundingBox(); expect(box!.height).toBeGreaterThanOrEqual(44); expect(box!.width).toBeGreaterThanOrEqual(44);
});

test('ketuk tombol: r01 sampai r06 diputar berurutan, kalimat yang diputar disorot, lalu kembali diam; tanpa suara perangkat', async ({ page }) => {
  await open(page, { delay: 400 });
  await listen(page).click();
  await expect(listen(page)).toHaveAttribute('aria-pressed', 'true');
  await expect(listen(page)).toHaveAttribute('aria-label', labels.stop.ar);
  const seen = new Set<string>();
  await expect.poll(async () => { const t = await page.locator('.reading-line-active').allTextContents(); if (t[0]) seen.add(t[0].trim()); return seen.size; }, { timeout: 10000, intervals: [50] }).toBeGreaterThanOrEqual(5);
  await expect(listen(page)).toHaveAttribute('aria-pressed', 'false', { timeout: 10000 });
  expect(await plays(page)).toEqual(['r01', 'r02', 'r03', 'r04', 'r05', 'r06'].map(r => 'play:' + r));
  await expect(page.locator('.reading-line-active')).toHaveCount(0);
  expect(await page.evaluate(() => (window as unknown as W).__spoken), 'tidak memakai suara perangkat').toBe(0);
});

test('ketuk lagi saat diputar: berhenti seketika dan urutan tidak berlanjut', async ({ page }) => {
  await open(page, { delay: 400 });
  await listen(page).click(); await expect.poll(async () => (await plays(page)).length).toBeGreaterThanOrEqual(1);
  await listen(page).click();
  await expect(listen(page)).toHaveAttribute('aria-pressed', 'false');
  const n = (await plays(page)).length;
  await page.waitForTimeout(1200);
  expect((await plays(page)).length).toBe(n);
  expect(await events(page)).toContain('pause');
  await expect(page.locator('.reading-line-active')).toHaveCount(0);
});

test('klip gagal di tengah urutan: berhenti (tanpa suara perangkat), pesan galat dari tim konten tampil, bisa dicoba lagi', async ({ page }) => {
  await open(page, { failAt: 'r03' });
  await listen(page).click();
  await expect(page.locator('.reading-error')).toContainText(labels.error.ar);
  await expect(listen(page)).toHaveAttribute('aria-pressed', 'false');
  expect(await plays(page)).toEqual(['play:r01', 'play:r02', 'play:r03']);
  expect(await page.evaluate(() => (window as unknown as W).__spoken)).toBe(0);
  await listen(page).click();   // coba lagi: pesan hilang saat mulai
  await expect(page.locator('.reading-error')).toHaveCount(0);
});

test('pindah halaman saat diputar: audio dihentikan', async ({ page }) => {
  await open(page, { delay: 600 });
  await listen(page).click(); await expect.poll(async () => (await plays(page)).length).toBeGreaterThanOrEqual(1);
  const before = (await events(page)).filter(e => e === 'pause').length;
  await page.evaluate(() => { location.hash = '#/'; });
  await expect.poll(async () => (await events(page)).filter(e => e === 'pause').length).toBeGreaterThan(before);
  const n = (await plays(page)).length;
  await page.waitForTimeout(1500);
  expect((await plays(page)).length).toBe(n);
});

for (const [w, h] of [[320, 568], [360, 640], [375, 667], [360, 740]] as const) for (const scheme of ['light', 'dark'] as const) test(`kartu bacaan ${w}x${h} (${scheme}, terjemahan nyala): tombol terjangkau, tanpa gulir dokumen, tombol Cek di layar, kontras axe`, async ({ page }) => {
  await open(page, { w, h, scheme, translation: true, delay: 5000 });
  const g = await page.evaluate(() => {
    const r = (s: string) => document.querySelector(s)!.getBoundingClientRect(), b = r('.reading-listen'), c = r('.reading-passage'), k = r('[data-testid=check-answer]');
    return { bh: b.height, bw: b.width, btop: b.top - c.top, cardH: c.height, cekBottom: k.bottom, doc: document.documentElement.scrollHeight - innerHeight, x: document.documentElement.scrollWidth - innerWidth };
  });
  expect(g.bh).toBeGreaterThanOrEqual(44); expect(g.bw).toBeGreaterThanOrEqual(44);
  expect(g.btop, 'tombol di dalam kartu').toBeGreaterThanOrEqual(-1);
  expect(g.cardH).toBeGreaterThanOrEqual(99);
  expect(g.cekBottom).toBeLessThanOrEqual(h + 1);
  expect(g.doc).toBeLessThanOrEqual(0); expect(g.x).toBeLessThanOrEqual(0);
  expect((await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa']).analyze()).violations).toEqual([]);
  await listen(page).click();   // kondisi diputar (tombol berhenti + sorotan) juga lolos axe
  await expect(page.locator('.reading-line-active')).toHaveCount(1);
  expect((await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa']).analyze()).violations).toEqual([]);
});

test('desktop: kartu bacaan yang bergulir mengikuti audio, bukan seluruh area soal', async ({ page }) => {
  await open(page, { w: 1410, h: 767, translation: true, delay: 500 });
  const card = page.locator('.reading-passage'), area = page.locator('.question-content');
  expect(await card.evaluate(el => el.scrollHeight > el.clientHeight + 2), 'isi kartu melebihi tingginya').toBe(true);
  await listen(page).click();
  await expect.poll(() => card.evaluate(el => el.scrollTop), { timeout: 10000, intervals: [100] }).toBeGreaterThan(0);
  expect(await area.evaluate(el => el.scrollTop), 'area soal tidak ikut bergulir').toBe(0);
  const inside = await page.evaluate(() => {
    const c = document.querySelector('.reading-passage')!.getBoundingClientRect(), r = document.querySelector('.reading-line-active')?.getBoundingClientRect();
    return !r || (r.top >= c.top - 1 && r.bottom <= c.bottom + 1);
  });
  expect(inside, 'kalimat aktif terlihat di dalam kartu').toBe(true);
});
