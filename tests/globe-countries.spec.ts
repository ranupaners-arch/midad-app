import { test, expect } from '@playwright/test';
import { createProfile, STORAGE_KEY } from '../app/src/domain/progress';

for (const width of [320, 390, 1280]) {
  test(`country focus and city locations at ${width}px`, async ({ page }) => {
    if (width === 390) await page.emulateMedia({ reducedMotion: 'no-preference' });
    await page.setViewportSize({ width, height: 844 });
    await page.addInitScript(({ key, profile }) => localStorage.setItem(key, JSON.stringify(profile)), {
      key: STORAGE_KEY, profile: { ...createProfile(), onboarded: true },
    });
    await page.goto('/?demo=0#/map');
    await expect(page.locator('.globe-canvas')).toHaveAttribute('data-land', 'ready');
    await expect(page.locator('.globe-port')).toHaveText(['Indonesia', 'Sri Lanka', 'Oman']);
    await page.getByRole('button', { name: 'Indonesia', exact: true }).click();
    await expect(page.locator('.globe-port')).toHaveText(['Jakarta', 'Banten', 'Lampung']);
    if (width === 390) await page.waitForTimeout(800);
    await expect(page.locator('.globe-canvas')).toHaveAttribute('data-provinces', 'visible');
    const boxes = [];
    for (const name of ['Jakarta', 'Banten', 'Lampung']) {
      const pin = page.getByRole('button', { name, exact: true });
      await expect(pin).toBeInViewport();
      boxes.push((await pin.boundingBox())!);
    }
    expect(boxes[0].x).toBeGreaterThan(boxes[1].x + boxes[1].width);
    expect(boxes[1].x).toBeGreaterThan(boxes[2].x + boxes[2].width);
    expect(boxes[2].y).toBeLessThan(boxes[0].y);
    await page.getByRole('button', { name: 'Jakarta', exact: true }).click();
    await expect(page.getByRole('link', { name: 'Buka wahdah Jakarta' })).toHaveAttribute('href', '#/unit/1');
    await page.keyboard.press('Escape');
    await page.getByRole('button', { name: 'Banten', exact: true }).click();
    await expect(page.getByRole('region', { name: 'Banten', exact: true }).getByText('مُقْفَلٌ', { exact: true })).toBeVisible();
    await page.keyboard.press('Escape');
    await page.screenshot({ path: `/tmp/globe-indonesia-${width}.png` });
    await page.getByRole('button', { name: /Semua negara/ }).click();
    if (width === 390) await page.waitForTimeout(800);
    await page.getByRole('button', { name: 'Sri Lanka', exact: true }).click();
    if (width === 390) await page.waitForTimeout(800);
    await expect(page.locator('.globe-port')).toHaveText(['Colombo']);
    await page.getByRole('button', { name: 'Colombo', exact: true }).click();
    await expect(page.getByRole('region', { name: 'Colombo', exact: true }).getByText('غَيْرُ مُتَاحٍ بَعْدُ')).toBeVisible();
    await page.getByRole('button', { name: 'Lihat seluruh negara' }).click();
    if (width === 390) await page.waitForTimeout(800);
    await page.getByRole('button', { name: 'Oman', exact: true }).click();
    if (width === 390) await page.waitForTimeout(800);
    await expect(page.locator('.globe-port')).toHaveText(['Muscat']);
    await expect(page.getByRole('button', { name: 'Muscat', exact: true })).toBeInViewport();
    await page.keyboard.press('Escape');
    await expect(page.locator('.globe-port')).toHaveText(['Indonesia', 'Sri Lanka', 'Oman']);
  });
}
