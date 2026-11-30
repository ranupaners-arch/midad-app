import { test, expect } from '@playwright/test';
import { createProfile, STORAGE_KEY } from '../app/src/domain/progress';

for (const scheme of ['light', 'dark'] as const) {
  test(`new SVG icons load across navigation, activities and rewards (${scheme})`, async ({ page }) => {
    await page.emulateMedia({ colorScheme: scheme });
    await page.setViewportSize({ width: 390, height: 844 });
    await page.addInitScript(({ key, value }) => localStorage.setItem(key, JSON.stringify(value)), {
      key: STORAGE_KEY, value: { ...createProfile(), onboarded: true, curriculum: 'shaharil', completedActivities: ['u1:dialogue'] },
    });
    await page.goto('/?demo=1#/unit/1');
    for (const file of ['star', 'book', 'compass', 'chest', 'journey', 'trophy', 'qalam', 'wardrobe']) {
      const img = page.locator(`img.icon[src*="/${file}.svg"]`).first();
      await expect(img).toBeAttached();
      await expect.poll(() => img.evaluate((el: HTMLImageElement) => el.complete && el.naturalWidth > 0)).toBe(true);
      await expect(img).toHaveAttribute('alt', '');
    }
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    await page.screenshot({ path: `/tmp/midad-new-icons-unit-${scheme}.png`, fullPage: true });
    await page.goto('/?demo=1#/');
    await page.screenshot({ path: `/tmp/midad-new-icons-home-${scheme}.png` });
  });
}

test('welcome uses the transparent drop illustration', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/#/welcome');
  const drop = page.locator('.floating-drop img.icon');
  await expect(drop).toHaveAttribute('src', /ink-drop.*\.svg/);
  await expect.poll(() => drop.evaluate((el: HTMLImageElement) => el.complete && el.naturalWidth > 0)).toBe(true);
});

test('SVG load failure retries without restoring the retired line icon', async ({ page }) => {
  await page.route('**/star.svg', route => route.request().resourceType() === 'image' ? route.abort() : route.continue());
  await page.addInitScript(({ key, value }) => localStorage.setItem(key, JSON.stringify(value)), {
    key: STORAGE_KEY, value: { ...createProfile(), onboarded: true },
  });
  await page.goto('/#/');
  await expect(page.locator('.stat-xp svg')).toHaveCount(0);
  await expect(page.locator('.stat-xp img.icon')).toHaveAttribute('src', /star\.svg\?r=1/, { timeout: 5000 });
});
