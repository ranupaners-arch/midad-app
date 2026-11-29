import { expect, test } from '@playwright/test';
import type { Locator, Page } from '@playwright/test';
import { readFileSync } from 'node:fs';
import { activities, questions, SHAHARIL_UNITS } from '../app/src/domain/content';
import { createProfile, STORAGE_KEY } from '../app/src/domain/progress';

// Syarat tinjauan UX untuk hasil jawaban: (1) penanda "terpilih" sebelum dicek = cincin radio (centang hanya berarti benar); (2) ikon hasil punya nama aksesibel; (3) kontras non-teks >= 3:1 (terang dan gelap).
const unit = SHAHARIL_UNITS[0], bank = questions(unit, activities(unit)[0], 'id');
const INDEX = bank.findIndex(q => q.kind === 'choice' && !!q.meaningTest);

async function open(page: Page, scheme: 'light' | 'dark' = 'light', language: 'id' | 'en' = 'id') {
  await page.emulateMedia({ colorScheme: scheme });
  const session = { unitId: 1, activityId: 'vocab-1', questionVersion: 2, cursor: INDEX, answers: bank.slice(0, INDEX).map(b => ({ questionId: b.id, correct: true, skipped: false, hinted: false })), hintAt: null };
  const profile = { ...createProfile(), onboarded: true, curriculum: 'shaharil', translation: true, language, session };
  await page.addInitScript(({ key, value }) => { if (!localStorage.getItem(key)) localStorage.setItem(key, JSON.stringify(value)); }, { key: STORAGE_KEY, value: profile });
  await page.setViewportSize({ width: 360, height: 812 });
  await page.goto('/#/unit/1/lesson/vocab-1');
  await expect(page.locator('.question-body')).toHaveAttribute('data-question-id', bank[INDEX].id);
}
const choice = (page: Page, id: string) => page.locator(`input[value="${id}"]`).locator('..');
const luminance = (rgb: number[]) => { const [r, g, b] = rgb.map(v => { const s = v / 255; return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4; }); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
const ratio = (a: number[], b: number[]) => { const [hi, lo] = [luminance(a), luminance(b)].sort((p, q) => q - p); return (hi + 0.05) / (lo + 0.05); };
const rgbOf = (s: string) => (s.match(/[\d.]+/g) ?? []).slice(0, 3).map(Number);
const css = (loc: Locator, prop: string) => loc.evaluate((el, p) => getComputedStyle(el).getPropertyValue(p), prop);

test('penanda terpilih sebelum dicek = cincin radio berisi titik (bukan centang); belum ada centang/silang sama sekali', async ({ page }) => {
  await open(page);
  const q = bank[INDEX], pick = q.choices![0].id;
  await expect(page.locator('.answer-choice svg.icon, .answer-choice img.icon')).toHaveCount(0);
  await choice(page, pick).click();
  await expect(choice(page, pick).locator('.choice-radio.on')).toHaveCount(1);
  await expect(page.locator('.answer-choice svg.icon, .answer-choice img.icon')).toHaveCount(0);
  await expect(page.locator('.choice-radio')).toHaveCount(q.choices!.length);
});

test('ikon hasil punya nama aksesibel berbeda (benar/salah) dengan atribut lang', async ({ page }) => {
  await open(page);
  const q = bank[INDEX], wrong = q.choices!.find(c => c.id !== q.answer)!.id;
  await choice(page, wrong).click(); await page.getByTestId('check-answer').click();
  const ok = choice(page, q.answer!).getByRole('img'), no = choice(page, wrong).getByRole('img');
  await expect(ok).toHaveAttribute('aria-label', /\S/); await expect(no).toHaveAttribute('aria-label', /\S/);
  expect(await ok.getAttribute('aria-label')).not.toBe(await no.getAttribute('aria-label'));
  await expect(ok).toHaveAttribute('lang', /^(ar|id|en)$/); await expect(no).toHaveAttribute('lang', /^(ar|id|en)$/);
});

for (const scheme of ['light', 'dark'] as const) test(`kontras non-teks >= 3:1: ikon dan batas pilihan terhadap latarnya (${scheme})`, async ({ page }) => {
  await open(page, scheme);
  const q = bank[INDEX], wrong = q.choices!.find(c => c.id !== q.answer)!.id;
  await choice(page, wrong).click(); await page.getByTestId('check-answer').click();
  const pageBg = rgbOf(await page.locator('.question-content').evaluate(el => { let n: Element | null = el; while (n) { const c = getComputedStyle(n).backgroundColor; if (c && c !== 'rgba(0, 0, 0, 0)' && c !== 'transparent') return c; n = n.parentElement; } return 'rgb(255,255,255)'; }));
  for (const id of [q.answer!, wrong]) {
    const lab = choice(page, id), bg = rgbOf(await css(lab, 'background-color')), border = rgbOf(await css(lab, 'border-top-color')), icon = rgbOf(await css(lab.locator('.choice-mark'), 'color'));
    expect(ratio(icon, bg), 'ikon terhadap latar pilihan').toBeGreaterThanOrEqual(3);
    expect(ratio(border, pageBg), 'batas terhadap latar halaman').toBeGreaterThanOrEqual(3);
  }
});

test('nama aksesibel ikon hasil = label Arab dari tim konten dengan lang=ar, juga saat bahasa terjemahan EN (UI belajar berbahasa Arab)', async ({ page }) => {
  const labels = JSON.parse(readFileSync('app/src/domain/jawabanLabels.json', 'utf8')) as { benar: { ar: string }; salah: { ar: string } };
  expect(labels.benar.ar).toMatch(/\S/); expect(labels.salah.ar).toMatch(/\S/);
  await open(page, 'light', 'en');
  const q = bank[INDEX], wrong = q.choices!.find(c => c.id !== q.answer)!.id;
  await choice(page, wrong).click(); await page.getByTestId('check-answer').click();
  await expect(choice(page, q.answer!).getByRole('img')).toHaveAttribute('aria-label', labels.benar.ar);
  await expect(choice(page, wrong).getByRole('img')).toHaveAttribute('aria-label', labels.salah.ar);
  await expect(choice(page, wrong).getByRole('img')).toHaveAttribute('lang', 'ar');
});

for (const scheme of ['light', 'dark'] as const) test(`kontras teks lencana huruf >= 4.5:1 di SEMUA baris pilihan sesudah dijawab, termasuk baris salah (${scheme})`, async ({ page }) => {
  await open(page, scheme);
  const q = bank[INDEX], wrong = q.choices!.find(c => c.id !== q.answer)!.id;
  await choice(page, wrong).click(); await page.getByTestId('check-answer').click();
  for (const c of q.choices!) {
    const lab = choice(page, c.id), key = lab.locator('.choice-key');
    const bg = rgbOf(await css(lab, 'background-color')), fg = rgbOf(await css(key, 'color'));
    const op = Number(await lab.evaluate(el => { let o = 1, n: Element | null = el; while (n) { o *= Number(getComputedStyle(n).opacity); n = n.parentElement; } return o; }));
    expect(op, 'baris tidak dipudarkan').toBe(1);
    expect(ratio(fg, bg), 'lencana ' + c.id).toBeGreaterThanOrEqual(4.5);
    if (c.id === q.answer || c.id === wrong) expect(ratio(rgbOf(await css(key, 'border-top-color')), bg), 'batas lencana ' + c.id).toBeGreaterThanOrEqual(3);
  }
});
