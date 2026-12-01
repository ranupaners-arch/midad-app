import { expect, test } from '@playwright/test';
import type { Page } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { createProfile, STORAGE_KEY } from '../app/src/domain/progress';

const sizes = [
  [1280, 720], [1366, 768], [1440, 900], [1920, 1080],
  [1024, 600], [900, 500], [800, 600], [761, 600],
  [768, 1024], [820, 1180], [760, 600], [375, 667], [320, 568],
] as const;
async function open(page: Page, language: 'id' | 'en' = 'id') {
  await page.addInitScript(({ key, profile }) => localStorage.setItem(key, JSON.stringify(profile)), {
    key: STORAGE_KEY, profile: { ...createProfile(), language, translation: true },
  });
  await page.goto('/#/welcome');
  await expect(page.locator('.language-options')).toBeVisible();
  await page.evaluate(() => document.fonts.ready);
}
async function fits(page: Page) {
  const layout = await page.evaluate(() => {
    const rect = (el: Element) => { const r = el.getBoundingClientRect(); return { left: r.left, right: r.right, top: r.top, bottom: r.bottom }; };
    const selectors = '.welcome-content h1, .welcome-content button, .language-card, .swatch, .starting-level';
    return {
      width: innerWidth, height: innerHeight,
      scrollWidth: document.documentElement.scrollWidth, scrollHeight: document.documentElement.scrollHeight,
      controls: [...document.querySelectorAll(selectors)].map(rect),
    };
  });
  expect(layout.scrollWidth, 'tanpa gulir horizontal').toBeLessThanOrEqual(layout.width);
  expect(layout.scrollHeight, 'seluruh slide muat tanpa gulir vertikal').toBeLessThanOrEqual(layout.height + 1);
  for (const r of layout.controls) {
    expect(r.left).toBeGreaterThanOrEqual(-1);
    expect(r.right).toBeLessThanOrEqual(layout.width + 1);
    expect(r.top).toBeGreaterThanOrEqual(0);
    expect(r.bottom).toBeLessThanOrEqual(layout.height + 1);
  }
}
for (const [width, height] of sizes) for (const scheme of ['light', 'dark'] as const) {
  test(`tiga slide ${width}x${height} (${scheme}) muat dan seluruh tombol terjangkau`, async ({ page }) => {
    await page.setViewportSize({ width, height });
    await page.emulateMedia({ colorScheme: scheme });
    await open(page, scheme === 'light' ? 'id' : 'en');
    for (let step = 0; step < 3; step++) {
      await expect(page.locator('.welcome-content')).toHaveAttribute('data-step', String(step));
      await fits(page);
      if (step < 2) await page.locator('.welcome-content > .md-btn').click();
    }
    await page.locator('.welcome-start-options > .md-btn').first().click();
    await expect(page).toHaveURL(/#\/$/);
  });
}

test('resize menjaga pilihan bahasa dan warna, kembali dan tes tahdid tetap berfungsi', async ({ page }) => {
  await page.setViewportSize({ width: 1366, height: 768 });
  await open(page);
  await page.getByLabel('English', { exact: false }).check();
  await page.locator('.welcome-content > .md-btn').click();
  await page.locator('.swatch').filter({ has: page.getByRole('radio', { name: 'فَيْرُوزِيٌّ' }) }).click();
  for (const [width, height] of sizes) {
    await page.setViewportSize({ width, height });
    await fits(page);
    await expect(page.getByRole('radio', { name: 'فَيْرُوزِيٌّ' })).toBeChecked();
  }
  await page.setViewportSize({ width: 1280, height: 720 });
  await page.getByRole('button', { name: 'رُجُوعٌ' }).click();
  await expect(page.getByRole('radio', { name: /English/ })).toBeChecked();
  await page.locator('.welcome-content > .md-btn').click();
  await page.locator('.welcome-content > .md-btn').click();
  await page.locator('.welcome-start-options > .md-btn--secondary').click();
  await expect(page.locator('.welcome-placement')).toBeVisible();
  await expect(page.locator('.welcome-content')).not.toHaveAttribute('data-step');
});

test('desktop: setiap slide lolos axe', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 720 });
  await open(page);
  for (let step = 0; step < 3; step++) {
    expect((await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa']).analyze()).violations).toEqual([]);
    if (step < 2) await page.locator('.welcome-content > .md-btn').click();
  }
});
