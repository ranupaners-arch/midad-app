import { expect, test } from '@playwright/test';
import type { Page } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { activities, questions, SHAHARIL_UNITS } from '../app/src/domain/content';
import { createProfile, STORAGE_KEY } from '../app/src/domain/progress';

// Hasil jawaban soal pilihan (UX Wiljasin [05][19]): pilihan SALAH bertanda silang (bukan centang), jawaban BENAR disorot hijau dengan centang; tidak hanya warna.
const unit = SHAHARIL_UNITS[0], bank = questions(unit, activities(unit)[0], 'id');
const INDEX = bank.findIndex(q => q.kind === 'choice' && !!q.meaningTest), LISTEN = bank.findIndex(q => q.kind === 'listen');

async function open(page: Page, index: number, scheme: 'light' | 'dark' = 'light') {
  await page.emulateMedia({ colorScheme: scheme });
  const session = { unitId: 1, activityId: 'vocab-1', questionVersion: 2, cursor: index, answers: bank.slice(0, index).map(b => ({ questionId: b.id, correct: true, skipped: false, hinted: false })), hintAt: null };
  const profile = { ...createProfile(), onboarded: true, curriculum: 'shaharil', translation: true, language: 'id', session };
  await page.addInitScript(({ key, value }) => { if (!localStorage.getItem(key)) localStorage.setItem(key, JSON.stringify(value)); }, { key: STORAGE_KEY, value: profile });
  await page.setViewportSize({ width: 360, height: 812 });
  await page.goto('/#/unit/1/lesson/vocab-1');
  await expect(page.locator('.question-body')).toHaveAttribute('data-question-id', bank[index].id);
}
const choice = (page: Page, id: string) => page.locator(`input[value="${id}"]`).locator('..');
const pathOf = (loc: import('@playwright/test').Locator) => loc.locator('svg.icon path, img.icon').first().evaluate(el => el.getAttribute('d') ?? el.getAttribute('src') ?? '');

for (const scheme of ['light', 'dark'] as const) test(`jawaban salah: pilihan salah bertanda silang, jawaban benar hijau bercentang (${scheme}), axe bersih`, async ({ page }) => {
  await open(page, INDEX, scheme);
  const q = bank[INDEX], wrong = q.choices!.find(c => c.id !== q.answer)!.id;
  await choice(page, wrong).click(); await page.getByTestId('check-answer').click();
  await expect(page.locator('.feedback-panel.wrong')).toBeVisible();
  await expect(page.locator('.answer-choice.is-wrong')).toHaveCount(1); await expect(page.locator('.answer-choice.is-correct')).toHaveCount(1);
  await expect(choice(page, wrong)).toHaveClass(/is-wrong/); await expect(choice(page, q.answer!)).toHaveClass(/is-correct/);
  const crossD = await pathOf(page.locator('.feedback-panel.wrong')), wrongD = await pathOf(choice(page, wrong)), rightD = await pathOf(choice(page, q.answer!));
  expect(wrongD).toBe(crossD);                       // silang yang sama dengan ikon lembar umpan balik salah
  expect(rightD).not.toBe(crossD);                   // jawaban benar bukan silang (centang)
  for (const c of q.choices!) if (c.id !== wrong && c.id !== q.answer) await expect(choice(page, c.id).locator('svg.icon, img.icon')).toHaveCount(0);   // pilihan lain tanpa ikon
  expect((await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa']).analyze()).violations).toEqual([]);
});

test('jawaban benar: hanya pilihan yang dipilih bertanda benar (hijau, centang); tidak ada pilihan salah ditandai', async ({ page }) => {
  await open(page, INDEX);
  const q = bank[INDEX];
  await choice(page, q.answer!).click(); await page.getByTestId('check-answer').click();
  await expect(page.locator('.feedback-panel.correct')).toBeVisible();
  await expect(page.locator('.answer-choice.is-correct')).toHaveCount(1); await expect(page.locator('.answer-choice.is-wrong')).toHaveCount(0);
});

test('soal dengar: sama; setelah muat ulang (pilihan lama tidak diingat) jawaban benar tetap disorot dan tidak ada tanda salah palsu', async ({ page }) => {
  await open(page, LISTEN);
  const q = bank[LISTEN], wrong = q.choices!.find(c => c.id !== q.answer)!.id;
  await choice(page, wrong).click(); await page.getByTestId('check-answer').click();
  await expect(page.locator('.answer-choice.is-wrong')).toHaveCount(1);
  await page.reload();
  await expect(page.locator('.feedback-panel')).toBeVisible();
  await expect(page.locator('.answer-choice.is-correct')).toHaveCount(1); await expect(page.locator('.answer-choice.is-wrong')).toHaveCount(0);
});

test('aturan terjemahan terkunci saat soal tidak berubah: tombol terjemahan tetap nonaktif setelah menjawab salah', async ({ page }) => {
  await open(page, INDEX);
  const q = bank[INDEX];
  await choice(page, q.choices!.find(c => c.id !== q.answer)!.id).click(); await page.getByTestId('check-answer').click();
  await expect(page.locator('.translation-toggle')).toBeDisabled();
});
