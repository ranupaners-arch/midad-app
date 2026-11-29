import { expect, test } from '@playwright/test';
import type { Page } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { activities, questions, SHAHARIL_UNITS } from '../app/src/domain/content';
import { createProfile, STORAGE_KEY } from '../app/src/domain/progress';

// Kartu bacaan di layar belajar HP: mengisi sisa tinggi (120-296 px), tombol Cek tidak terdorong keluar layar, pemudaran gulir hanya bila ada isi di bawah.
const unit = SHAHARIL_UNITS[0], reading = activities(unit).find(a => a.kind === 'reading')!, bank = questions(unit, reading, 'id');
const done = activities(unit).slice(0, activities(unit).indexOf(reading)).map(a => `u1:${a.id}`);
const SIZES = [[320, 667], [360, 667], [375, 667], [320, 740], [360, 740], [375, 740], [320, 812], [360, 812], [375, 812]] as const;

async function open(page: Page, w: number, h: number, index: number, translation: boolean, scheme: 'light' | 'dark' = 'light') {
  await page.emulateMedia({ colorScheme: scheme });
  const session = { unitId: 1, activityId: reading.id, questionVersion: 2, cursor: index, answers: bank.slice(0, index).map(b => ({ questionId: b.id, correct: true, skipped: false, hinted: false })), hintAt: null };
  const profile = { ...createProfile(), onboarded: true, curriculum: 'shaharil', translation, language: 'id', completedActivities: done, session };
  await page.addInitScript(({ key, value }) => { if (!localStorage.getItem(key)) localStorage.setItem(key, JSON.stringify(value)); }, { key: STORAGE_KEY, value: profile });
  await page.setViewportSize({ width: w, height: h });
  await page.goto(`/#/unit/1/lesson/${reading.id}`);
  await expect(page.locator('.question-body')).toHaveAttribute('data-question-id', bank[index].id);
}
const box = (page: Page, sel: string) => page.locator(sel).first().evaluate(el => { const r = el.getBoundingClientRect(); return { top: r.top, bottom: r.bottom, h: r.height }; });

for (const [w, h] of SIZES) for (const translation of [true, false]) for (const index of [0, 4]) test(`bacaan ${w}x${h} soal ${index + 1} (terjemahan ${translation ? 'nyala' : 'mati'}): kartu 120-302 px, tombol Cek di dalam layar, tanpa gulir horizontal`, async ({ page }) => {
  {                                                                          // soal 1 (2 pilihan) dan soal 5 (3 pilihan)
    await open(page, w, h, index, translation);
    const card = await box(page, '.reading-passage'), cek = await box(page, '[data-testid=check-answer]');
    expect(card.h).toBeGreaterThanOrEqual(119); expect(card.h).toBeLessThanOrEqual(303);
    expect(cek.bottom, 'tombol Cek terlihat').toBeLessThanOrEqual(h + 1); expect(cek.top).toBeGreaterThanOrEqual(0);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    const more = await page.locator('.reading-passage').getAttribute('data-more'), overflow = await page.locator('.reading-passage').evaluate(el => el.scrollHeight > el.clientHeight + 2);
    expect(more === 'true', 'pemudaran hanya bila ada isi di bawah').toBe(overflow);
  }
});

test('layar longgar (375x812, terjemahan mati): isi bacaan tampil penuh tanpa gulir dan tanpa pemudaran', async ({ page }) => {
  await open(page, 375, 812, 0, false);
  const el = page.locator('.reading-passage');
  expect(await el.evaluate(e => e.scrollHeight <= e.clientHeight + 2)).toBe(true);
  await expect(el).not.toHaveAttribute('data-more', 'true');
});

test('layar sempit (320x667, terjemahan nyala): kartu bergulir, pemudaran muncul lalu hilang di dasar gulir', async ({ page }) => {
  await open(page, 320, 667, 4, true);
  const el = page.locator('.reading-passage');
  await expect(el).toHaveAttribute('data-more', 'true');
  await el.evaluate(e => { e.scrollTop = e.scrollHeight; });
  await expect(el).not.toHaveAttribute('data-more', 'true');
});

for (const scheme of ['light', 'dark'] as const) test(`setelah menjawab (salah) tombol lanjut tetap di dalam layar 360x667 dan axe bersih (${scheme})`, async ({ page }) => {
  await open(page, 360, 667, 4, true, scheme);
  const q = bank[4], wrong = q.choices!.find(c => c.id !== q.answer)!.id;
  await page.locator(`input[value="${wrong}"]`).locator('..').click(); await page.getByTestId('check-answer').click();
  await expect(page.locator('.feedback-panel.wrong')).toBeVisible();
  const btn = await box(page, '.feedback-panel button');
  expect(btn.bottom).toBeLessThanOrEqual(667 + 1);
  expect((await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa']).analyze()).violations).toEqual([]);
});

test('huruf pilihan Arab di layar HP cukup besar (>= 24 px) agar harakat «وَأَنْتِ» / «وَأَنْتَ» terbaca; label ikon Arab bila tersedia memakai lang=ar', async ({ page }) => {
  await open(page, 360, 812, 4, false);
  for (const sz of await page.locator('.answer-choice .choice-arabic').evaluateAll(els => els.map(e => parseFloat(getComputedStyle(e).fontSize)))) expect(sz).toBeGreaterThanOrEqual(24);
  const q = bank[4], wrong = q.choices!.find(c => c.id !== q.answer)!.id;
  await page.locator(`input[value="${wrong}"]`).locator('..').click(); await page.getByTestId('check-answer').click();
  const ok = page.locator(`input[value="${q.answer}"]`).locator('..').getByRole('img');
  await expect(ok).toHaveAttribute('lang', 'ar'); expect(await ok.getAttribute('aria-label')).toMatch(/[ً-ْ]/);   // Arab berharakat dari tim konten
});

for (const [w, h] of [[320, 667], [360, 740], [375, 812]] as const) for (const translation of [false, true]) test(`tawaran petunjuk muncul tanpa menggeser tata letak: kartu bacaan tetap, tombol «تَلْمِيحٌ» >= 44x44, tidak menutup tombol Cek (${w}x${h}, terjemahan ${translation ? 'nyala' : 'mati'})`, async ({ page }) => {
  test.setTimeout(60000);
  await open(page, w, h, 4, translation);
  const before = await box(page, '.reading-passage'), actionsTop = (await box(page, '.question-actions')).top;
  await expect(page.locator('.hint-offer')).toHaveCount(0);
  await expect(page.locator('.hint-offer')).toBeVisible({ timeout: 30000 });             // muncul sesudah ±20 dtk tanpa interaksi
  const after = await box(page, '.reading-passage');
  expect(Math.abs(after.h - before.h), 'tinggi kartu tidak berubah').toBeLessThan(0.5); expect(Math.abs(after.top - before.top)).toBeLessThan(0.5);
  const offer = await box(page, '.hint-offer'), btn = await page.getByRole('button', { name: 'تَلْمِيحٌ', exact: true }).evaluate(el => { const r = el.getBoundingClientRect(); return { w: r.width, h: r.height }; });
  expect(btn.w).toBeGreaterThanOrEqual(44); expect(btn.h).toBeGreaterThanOrEqual(44);
  expect(offer.bottom, 'tawaran tidak menutup bilah tombol').toBeLessThanOrEqual(actionsTop + 1); expect(offer.top).toBeGreaterThanOrEqual(0);
  expect((await box(page, '[data-testid=check-answer]')).bottom).toBeLessThanOrEqual(h + 1);
  await page.locator('.question-content').evaluate(el => { el.scrollTop = el.scrollHeight; });   // pilihan terakhir bisa digulir ke atas tawaran (tidak tertutup)
  const last = await box(page, '.answer-choice:last-of-type'), offerNow = await box(page, '.hint-offer');
  expect(last.bottom, 'pilihan terakhir tidak tertutup tawaran').toBeLessThanOrEqual(offerNow.top + 1);
});
