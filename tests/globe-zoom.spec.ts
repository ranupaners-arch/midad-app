import { test, expect } from '@playwright/test';
import { createProfile, STORAGE_KEY } from '../app/src/domain/progress';

test.beforeEach(async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.addInitScript(({ key, profile }) => localStorage.setItem(key, JSON.stringify(profile)), {
    key: STORAGE_KEY, profile: { ...createProfile(), onboarded: true, theme: 'dark' },
  });
  await page.goto('/?demo=0#/map');
  await expect(page.locator('.globe-canvas')).toHaveAttribute('data-land', 'ready');
});

test('zoom out restores the whole globe for every country', async ({ page }) => {
  const canvas = page.locator('.globe-canvas');
  await expect(canvas).toHaveAttribute('data-provinces', 'hidden');
  for (const country of ['Indonesia', 'Sri Lanka', 'Oman']) {
    await page.getByRole('button', { name: country, exact: true }).click();
    if (country === 'Indonesia') {
      await expect(canvas).toHaveAttribute('data-provinces', 'visible');
      await page.screenshot({ path: '/tmp/globe-provinces-dark.png' });
    }
    for (let i = 0; i < 15 && await page.locator('.globe-country-back').count(); i++) {
      await page.getByRole('button', { name: 'Perkecil globe' }).click();
    }
    await expect(page.locator('.globe-country-back')).toHaveCount(0);
    await expect(page.locator('.globe-port')).toHaveText(['Indonesia', 'Sri Lanka', 'Oman']);
    await expect(canvas).toHaveAttribute('data-provinces', 'hidden');
    for (const name of ['Indonesia', 'Sri Lanka', 'Oman']) {
      await expect(page.getByRole('button', { name, exact: true })).toBeInViewport();
    }
  }
});

test('pinch out restores overview without continuing the previous gesture', async ({ page }) => {
  await page.getByRole('button', { name: 'Indonesia', exact: true }).click();
  await expect(page.locator('.globe-canvas')).toHaveAttribute('data-provinces', 'visible');
  const cdp = await page.context().newCDPSession(page);
  const points = (left: number, right: number) => [{ x: left, y: 650, id: 1 }, { x: right, y: 650, id: 2 }];
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: points(70, 310) });
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: points(140, 240) });
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: points(188, 192) });
  await expect(page.locator('.globe-country-back')).toHaveCount(0);
  const before = await page.getByRole('button', { name: 'Indonesia', exact: true }).boundingBox();
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: points(100, 280) });
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
  expect(await page.getByRole('button', { name: 'Indonesia', exact: true }).boundingBox()).toEqual(before);
  await cdp.detach();
});

test('province download failure keeps the globe usable', async ({ page }) => {
  await page.route('**/indonesia-province-lines*.json*', route => route.abort());
  await page.getByRole('button', { name: 'Indonesia', exact: true }).click();
  await expect(page.getByRole('status')).toHaveText('Batas provinsi belum tersedia.');
  await page.getByRole('button', { name: 'Jakarta', exact: true }).click();
  await expect(page.getByRole('link', { name: 'Buka wahdah Jakarta' })).toBeVisible();
  await page.getByRole('button', { name: 'Lihat seluruh negara' }).click();
  await expect(page.getByRole('status')).toHaveCount(0);
});
