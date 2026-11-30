import { expect, test } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { createProfile, STORAGE_KEY } from '../app/src/domain/progress';

const LABEL = 'صَوْتٌ مُوَلَّدٌ بِالذَّكَاءِ الِاصْطِنَاعِيِّ';
for (const [width, height] of [[360, 740], [375, 667], [320, 568]] as const) for (const scheme of ['light', 'dark'] as const) test(`Kosakataku Wahdah 1 ${width}x${height} (${scheme}): satu label suara sintetis di atas daftar, bukan di tiap baris, kontras cukup`, async ({ page }) => {
  await page.emulateMedia({ colorScheme: scheme });
  const profile = { ...createProfile(), onboarded: true, curriculum: 'shaharil', translation: true, language: 'id' };
  await page.addInitScript(({ key, value }) => { localStorage.setItem(key, JSON.stringify(value)); }, { key: STORAGE_KEY, value: profile });
  await page.setViewportSize({ width, height });
  await page.goto('/#/unit/1/words');
  const label = page.locator('.vocabulary-ai-label');
  await expect(label).toHaveCount(1);
  await expect(label).toContainText(LABEL);
  await expect(label.locator('.translation')).toBeVisible();
  await expect(page.locator('.vocabulary-list')).not.toContainText(LABEL);
  const order = await page.evaluate(() => { const a = document.querySelector('.vocabulary-overview')!.getBoundingClientRect(), l = document.querySelector('.vocabulary-ai-label')!.getBoundingClientRect(), s = document.querySelector('.vocabulary-search')!.getBoundingClientRect(); return { afterCard: l.top >= a.bottom - 1, beforeSearch: l.bottom <= s.top + 1, overflowX: document.documentElement.scrollWidth > innerWidth, labelTop: l.top }; });
  expect(order.afterCard && order.beforeSearch).toBe(true);
  expect(order.overflowX).toBe(false);
  expect((await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa']).include('.vocabulary-screen').analyze()).violations).toEqual([]);
});
