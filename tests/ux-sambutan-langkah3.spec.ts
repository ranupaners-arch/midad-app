import { expect, test } from '@playwright/test';
import { createProfile, STORAGE_KEY } from '../app/src/domain/progress';

// Langkah 3 sambutan («اخْتَرْ نُقْطَةَ الْبِدَايَةِ»): catatan dan tombol «رُجُوعٌ» tidak bersinggungan (jarak >= 8 px), tombol di dalam layar, dokumen tidak menggulir.
for (const [w, h] of [[360, 640], [360, 740], [375, 667]] as const) for (const scheme of ['light', 'dark'] as const) test(`sambutan langkah 3 ${w}x${h} (${scheme}): catatan tidak menempel pada tombol kembali, tanpa gulir`, async ({ page }) => {
  await page.emulateMedia({ colorScheme: scheme });
  const profile = { ...createProfile(), onboarded: false, curriculum: 'shaharil', translation: false, language: 'id' };
  await page.addInitScript(({ key, value }) => { if (!localStorage.getItem(key)) localStorage.setItem(key, JSON.stringify(value)); }, { key: STORAGE_KEY, value: profile });
  await page.setViewportSize({ width: w, height: h });
  await page.goto('/#/welcome');
  for (let i = 0; i < 2; i++) await page.getByRole('button', { name: 'مُتَابَعَة', exact: true }).click();
  await expect(page.locator('.starting-level')).toBeVisible();
  const g = await page.evaluate(() => { const b = (s: string) => document.querySelector(s)!.getBoundingClientRect(); const n = b('.welcome-note'), k = b('.onboarding-back'); return { gap: k.top - n.bottom, bottom: innerHeight - k.bottom, h: k.height, scroll: document.documentElement.scrollHeight - innerHeight }; });
  expect(g.gap, 'jarak catatan-tombol').toBeGreaterThanOrEqual(8);
  expect(g.bottom, 'tombol di dalam layar').toBeGreaterThanOrEqual(8);
  expect(g.h).toBeGreaterThanOrEqual(44);
  expect(g.scroll).toBeLessThanOrEqual(0);
});
