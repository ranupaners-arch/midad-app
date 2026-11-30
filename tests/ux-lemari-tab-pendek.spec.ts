import { expect, test } from '@playwright/test';
import { createProfile, STORAGE_KEY } from '../app/src/domain/progress';

// HP pendek dengan terjemahan nyala: baris tab kategori lemari terlihat utuh (tidak terpotong setengah) di jendela gulir sebelum digulir.
for (const [w, h] of [[375, 667], [360, 740]] as const) for (const demo of ['1', '0'] as const) test(`lemari ${w}x${h} (demo=${demo}, terjemahan nyala): tab kategori terlihat utuh di jendela gulir`, async ({ page }) => {
  const profile = { ...createProfile(), onboarded: true, curriculum: 'shaharil', translation: true, language: 'id', dates: 3, xp: 40 };
  await page.addInitScript(({ key, value }) => { if (!localStorage.getItem(key)) localStorage.setItem(key, JSON.stringify(value)); }, { key: STORAGE_KEY, value: profile });
  await page.setViewportSize({ width: w, height: h });
  await page.goto(`/?demo=${demo}#/wardrobe`);
  await expect(page.locator('.customization-tabs')).toBeVisible();
  const g = await page.evaluate(() => {
    const box = document.querySelector('.wardrobe-content')!.getBoundingClientRect(), tab = document.querySelector('.customization-tabs > button')!.getBoundingClientRect(), stage = document.querySelector('.wardrobe-stage')!.getBoundingClientRect();
    return { tabTop: tab.top - box.top, tabBottom: box.bottom - tab.bottom, tabH: tab.height, stage: stage.height, doc: document.documentElement.scrollHeight - innerHeight, x: document.documentElement.scrollWidth - innerWidth };
  });
  expect(g.tabTop, 'tab di dalam jendela (atas)').toBeGreaterThanOrEqual(0);
  expect(g.tabBottom, 'tab utuh di jendela (bawah)').toBeGreaterThanOrEqual(4);
  expect(g.tabH).toBeGreaterThanOrEqual(44);
  expect(g.stage, 'panggung tetap terbaca').toBeGreaterThanOrEqual(80);
  expect(g.doc).toBeLessThanOrEqual(0); expect(g.x).toBeLessThanOrEqual(0);
});
