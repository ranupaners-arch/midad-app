import { expect, test } from '@playwright/test';
import type { Page } from '@playwright/test';
import { activities, questions, SHAHARIL_UNITS } from '../app/src/domain/content';
import { createProfile, STORAGE_KEY } from '../app/src/domain/progress';

// Layar pendek: area soal bacaan (kartu + pilihan) lebih tinggi dari ruangnya, jadi pilihan terakhir ada di bawah. Pemudaran tepi bawah menandai isi di bawah,
// area bisa digulir sampai pilihan terakhir utuh di atas tawaran petunjuk, dan pemudaran hilang di dasar.
const unit = SHAHARIL_UNITS[0], reading = activities(unit).find(a => a.kind === 'reading')!, bank = questions(unit, reading, 'id');
const done = activities(unit).slice(0, activities(unit).indexOf(reading)).map(a => `u1:${a.id}`);

async function open(page: Page, w: number, h: number, translation: boolean, scheme: 'light' | 'dark' = 'light') {
  await page.emulateMedia({ colorScheme: scheme });
  const session = { unitId: 1, activityId: reading.id, questionVersion: 2, cursor: 4, answers: bank.slice(0, 4).map(b => ({ questionId: b.id, correct: true, skipped: false, hinted: false })), hintAt: null };
  const profile = { ...createProfile(), onboarded: true, curriculum: 'shaharil', translation, language: 'id', completedActivities: done, session };
  await page.addInitScript(({ key, value }) => { if (!localStorage.getItem(key)) localStorage.setItem(key, JSON.stringify(value)); }, { key: STORAGE_KEY, value: profile });
  await page.setViewportSize({ width: w, height: h });
  await page.goto(`/#/unit/1/lesson/${reading.id}`);
  await expect(page.locator('.question-body')).toHaveAttribute('data-question-id', bank[4].id);
}
const mask = (page: Page) => page.locator('.question-content').evaluate(el => getComputedStyle(el).maskImage || getComputedStyle(el).webkitMaskImage);

for (const scheme of ['light', 'dark'] as const) test(`360x667 (${scheme}, terjemahan nyala): pemudaran menandai pilihan di bawah; setelah tawaran petunjuk muncul, area bisa digulir sampai pilihan terakhir utuh di atas tawaran`, async ({ page }) => {
  test.setTimeout(70000);
  await open(page, 360, 667, true, scheme);
  await expect(page.locator('.question-content')).toHaveAttribute('data-more', 'true');
  expect(await mask(page)).not.toBe('none');
  await expect(page.locator('.hint-offer')).toBeVisible({ timeout: 40000 });
  expect(await page.evaluate(() => document.documentElement.scrollHeight - innerHeight), 'dokumen tidak menggulir').toBeLessThanOrEqual(0);
  await page.locator('.question-content').evaluate(el => { el.scrollTop = el.scrollHeight; });
  await expect(page.locator('.question-content')).not.toHaveAttribute('data-more', 'true');
  expect(await mask(page)).toBe('none');
  const g = await page.evaluate(() => { const last = [...document.querySelectorAll('.answer-choice')].at(-1)!.getBoundingClientRect(), offer = document.querySelector('.hint-offer')!.getBoundingClientRect(), area = document.querySelector('.question-content')!.getBoundingClientRect(); return { lastBottom: last.bottom, offerTop: offer.top, areaBottom: area.bottom }; });
  expect(g.lastBottom, 'pilihan terakhir utuh di atas tawaran').toBeLessThanOrEqual(g.offerTop + 1);
  expect(g.lastBottom).toBeLessThanOrEqual(g.areaBottom + 1);
});

test('layar longgar (375x812, terjemahan mati): isi muat, tanpa pemudaran', async ({ page }) => {
  await open(page, 375, 812, false);
  await expect(page.locator('.question-content')).not.toHaveAttribute('data-more', 'true');
  expect(await mask(page)).toBe('none');
});
