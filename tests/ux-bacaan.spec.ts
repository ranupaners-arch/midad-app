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

for (const [w, h] of SIZES) for (const translation of [true, false]) for (const index of [0, 4]) test(`bacaan ${w}x${h} soal ${index + 1} (terjemahan ${translation ? 'nyala' : 'mati'}): kartu 100-302 px, tombol Cek di dalam layar, tanpa gulir horizontal`, async ({ page }) => {
  {                                                                          // soal 1 (2 pilihan) dan soal 5 (3 pilihan)
    await open(page, w, h, index, translation);
    const card = await box(page, '.reading-passage'), cek = await box(page, '[data-testid=check-answer]');
    expect(card.h).toBeGreaterThanOrEqual(99); expect(card.h).toBeLessThanOrEqual(h >= 780 ? 331 : 303);   // layar tinggi (>= 780): batas 330 px agar header tombol audio tidak memaksa gulir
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
  expect(await page.locator('.question-content').evaluate(el => el.scrollTop), 'area soal tidak bergulir sendiri').toBe(0);
  const header = await box(page, '.lesson-header'), title = await box(page, '.question-title');
  expect(title.top, 'baris pertama soal tidak terpotong di bawah header').toBeGreaterThanOrEqual(header.bottom - 1);
  // Kartu bacaan kini lebih tinggi (identitas teks + min 190 px): di layar pendek pilihan terakhir ada di bawah area soal. Syarat: area bisa digulir sampai pilihan terakhir utuh di atas tawaran (pemudaran tepi bawah: ux-bacaan-area-soal.spec).
  await page.locator('.question-content').evaluate(el => { el.scrollTop = el.scrollHeight; });
  const last = await box(page, '.answer-choice:last-of-type'), offerNow = await box(page, '.hint-offer');
  expect(last.bottom, 'pilihan terakhir tidak tertutup tawaran (setelah menggulir area soal)').toBeLessThanOrEqual(offerNow.top + 1);
});

test('tautan «قَطَرَاتٌ إِضَافِيَّةٌ» pada tawaran (bila petunjuk habis) tampil dan berukuran >= 44 px', async ({ page }) => {
  test.setTimeout(60000);
  const session = { unitId: 1, activityId: reading.id, questionVersion: 2, cursor: 4, answers: bank.slice(0, 4).map(b => ({ questionId: b.id, correct: true, skipped: false, hinted: false })), hintAt: null };
  const profile = { ...createProfile(), onboarded: true, curriculum: 'shaharil', translation: false, language: 'id', completedActivities: done, session, hintsUsed: 3, hintDay: new Date().toISOString().slice(0, 10), dates: 0 };
  await page.addInitScript(({ key, value }) => { if (!localStorage.getItem(key)) localStorage.setItem(key, JSON.stringify(value)); }, { key: STORAGE_KEY, value: profile });
  await page.setViewportSize({ width: 360, height: 740 });
  await page.goto('/#/unit/1/lesson/' + reading.id);
  const link = page.locator('.hint-offer a');
  await expect(link).toBeVisible({ timeout: 30000 });
  const r = await link.evaluate(el => { const b = el.getBoundingClientRect(); return { w: b.width, h: b.height }; });
  expect(r.w).toBeGreaterThanOrEqual(44); expect(r.h).toBeGreaterThanOrEqual(44);
});

const luminance = (rgb: number[]) => { const [r, g, b] = rgb.map(v => { const x = v / 255; return x <= 0.03928 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4; }); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
const ratio = (a: number[], b: number[]) => { const [hi, lo] = [luminance(a), luminance(b)].sort((p, q) => q - p); return (hi + 0.05) / (lo + 0.05); };
const rgbOf = (s: string) => (s.match(/[\d.]+/g) ?? []).slice(0, 3).map(Number);

for (const [w, h] of [[320, 667], [360, 740], [375, 812]] as const) for (const translation of [false, true]) for (const scheme of ['light', 'dark'] as const) test(`petunjuk dipakai ${w}x${h} (terjemahan ${translation ? 'nyala' : 'mati'}, ${scheme}): kartu bacaan 100 px tanpa menggulir, soal utuh, kartu petunjuk/XP/Cek utuh, pilihan tersingkir terbaca`, async ({ page }) => {
  test.setTimeout(60000);
  await open(page, w, h, 4, translation, scheme);
  await expect(page.locator('.hint-offer')).toBeVisible({ timeout: 30000 });
  await page.getByRole('button', { name: 'تَلْمِيحٌ', exact: true }).click();
  const gone = page.locator('.answer-choice.eliminated');
  await expect(gone).toHaveCount(1); await expect(page.locator('.hint-content')).toBeVisible();
  await page.waitForTimeout(400);
  expect(await page.locator('.question-content').evaluate(el => el.scrollTop), 'area soal tidak digulir').toBe(0);
  const hidden = await page.locator('.reading-passage').evaluate(el => getComputedStyle(el).display === 'none');   // kartu < 90 px dan kalimat tanya mengutip kalimat kunci: kartu disembunyikan
  const quotes = bank[4].prompt.ar.includes('«'), tightest = w === 320 && h === 667 && translation;
  if (hidden) expect(quotes, 'kartu disembunyikan hanya bila kalimat tanya mengutip kalimat kunci').toBe(true);
  if (tightest && quotes) expect(hidden, 'soal berkutipan di 320x667 + terjemahan: kartu bacaan disembunyikan').toBe(true);
  if (!hidden) { const card = await box(page, '.reading-passage'); expect(card.h, 'kartu bacaan diciutkan (56-100 px)').toBeLessThanOrEqual(101); expect(card.h).toBeGreaterThanOrEqual(55); }
  if (hidden) expect(await page.locator('.reading-passage').evaluate(el => el.getBoundingClientRect().height), 'kartu tersembunyi tidak memakai ruang').toBe(0);
  if (!(tightest && !quotes)) expect(await page.locator('.question-content').evaluate(el => el.scrollHeight <= el.clientHeight + 1), 'soal dan pilihan tidak meluap (tanpa gulir)').toBe(true);   // tanpa kutipan di kalimat tanya kartu tidak disembunyikan, jadi layar tersempit boleh menggulir
  if (!(tightest && !quotes)) {
  const third = await page.locator('.answer-choice').last().evaluate(el => { const r = el.getBoundingClientRect(); return { top: r.top, bottom: r.bottom }; }), area = await box(page, '.question-content');
  expect(third.top).toBeGreaterThanOrEqual(area.top - 1); expect(third.bottom, 'pilihan ke-3 utuh di dalam area soal').toBeLessThanOrEqual(area.bottom + 1);
  }
  const header = await box(page, '.lesson-header'), title = await box(page, '.question-title');
  expect(title.top, 'baris pertama soal tidak terpotong di bawah header').toBeGreaterThanOrEqual(header.bottom - 1);
  const wrap = await box(page, '.question-content'), hint = await box(page, '.hint-content'), xp = await box(page, '.hint-xp'), cek = await box(page, '[data-testid=check-answer]');
  expect(hint.top, 'kartu petunjuk di slot di bawah area soal, tidak menutup pilihan').toBeGreaterThanOrEqual(wrap.bottom - 1);
  expect(xp.top, 'XP di luar kartu petunjuk').toBeGreaterThanOrEqual(hint.bottom - 1); expect(cek.top).toBeGreaterThanOrEqual(xp.bottom - 1); expect(cek.bottom).toBeLessThanOrEqual(h + 1);
  expect(await page.locator('.hint-content').evaluate(el => el.scrollWidth <= el.clientWidth + 1 && el.scrollHeight <= el.clientHeight + 1), 'teks kartu petunjuk tidak terpotong').toBe(true);
  const text = gone.locator('.choice-arabic, .choice-native').first(), active = page.locator('.answer-choice:not(.eliminated)').first();
  expect(await text.evaluate(el => getComputedStyle(el).textDecorationLine), 'tanpa coretan').toBe('none');
  expect(await gone.locator('.choice-radio').evaluate(el => getComputedStyle(el).backgroundImage), 'cincin bergaris miring').toContain('linear-gradient');
  const bg = rgbOf(await gone.evaluate(el => getComputedStyle(el).backgroundColor)), fg = rgbOf(await text.evaluate(el => getComputedStyle(el).color)), fgActive = rgbOf(await active.locator('.choice-arabic, .choice-native').first().evaluate(el => getComputedStyle(el).color));
  expect(Number(await gone.evaluate(el => getComputedStyle(el).opacity)), 'tidak diredam lewat opasitas').toBe(1);
  expect(ratio(fg, bg), 'teks dan harakat pilihan tersingkir >= 3:1').toBeGreaterThanOrEqual(3);
  expect(fg.join(','), 'warna teks beda dari pilihan aktif').not.toBe(fgActive.join(','));
});

for (const index of [0, 2]) test(`soal tanpa kutipan (soal ${index + 1}) tidak pernah disembunyikan kartu bacaannya saat petunjuk dipakai (320x667, terjemahan nyala)`, async ({ page }) => {
  test.setTimeout(60000);
  expect(bank[index].prompt.ar, 'soal ini tanpa kutipan «»').not.toContain('«');
  await open(page, 320, 667, index, true);
  await expect(page.locator('.hint-offer')).toBeVisible({ timeout: 30000 });
  await page.getByRole('button', { name: 'تَلْمِيحٌ', exact: true }).click();
  await expect(page.locator('.hint-content')).toBeVisible(); await page.waitForTimeout(400);
  expect(await page.locator('.reading-passage').evaluate(el => getComputedStyle(el).display), 'kartu bacaan tetap tampil').not.toBe('none');
});
