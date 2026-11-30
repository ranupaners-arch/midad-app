import { expect, test } from '@playwright/test';
import { createProfile, STORAGE_KEY } from '../app/src/domain/progress';

for (const viewport of [{ width: 320, height: 667 }, { width: 390, height: 760 }, { width: 412, height: 915 }, { width: 1280, height: 900 }]) {
  test(`wardrobe cards stay clear of preview and selection preserves scroll at ${viewport.width}`, async ({ page }) => {
    await page.setViewportSize(viewport);
    await page.addInitScript(({ key, profile }) => localStorage.setItem(key, JSON.stringify(profile)), {
      key: STORAGE_KEY, profile: { ...createProfile(), onboarded: true, translation: true, theme: 'dark' },
    });
    await page.goto('/?demo=1#/wardrobe');
    const content = page.locator('.wardrobe-content');
    const stage = page.locator('.wardrobe-stage');
    await expect(stage).toBeVisible();
    await page.locator('.animal-picker input').nth(1).click();
    await page.locator('.customization-tabs button').nth(2).click();
    const last = page.locator('.customization-option').last();
    await last.scrollIntoViewIfNeeded();
    const before = await content.evaluate(el => el.scrollTop);
    expect(before).toBeGreaterThan(0);
    const preview = (await stage.boundingBox())!;
    const card = (await last.boundingBox())!;
    if (viewport.width < 900) {
      expect(preview.height).toBeLessThanOrEqual(160);
      expect(card.y).toBeGreaterThanOrEqual(preview.y + preview.height);
    }
    await last.locator('input').click();
    await expect(last.locator('input')).toBeChecked();
    expect(await content.evaluate(el => el.scrollTop)).toBeCloseTo(before, 0);
    await page.keyboard.press('ArrowLeft');
    await expect(page.locator('.customization-option input:focus')).toHaveCount(1);
    expect(await content.evaluate(el => el.scrollTop)).toBeGreaterThan(0);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    await page.screenshot({ path: `/tmp/wardrobe-after-${viewport.width}.png` });
    await page.locator('.wardrobe-save button').click();
    await expect(page.locator('.saved-message')).toBeVisible();
    expect(await content.evaluate(el => el.scrollTop)).toBeGreaterThan(0);
  });
}
