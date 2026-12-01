import { expect, test } from '@playwright/test';
import { createProfile, STORAGE_KEY } from '../app/src/domain/progress';

for (const [width, height] of [[320, 667], [375, 740], [1366, 768]] as const) {
  test(`ikon card ${width}px terbaca dan tetap berada dalam badge`, async ({ page }) => {
    await page.setViewportSize({ width, height });
    await page.addInitScript(({ key, profile }) => localStorage.setItem(key, JSON.stringify(profile)), {
      key: STORAGE_KEY, profile: { ...createProfile(), onboarded: true, curriculum: 'shaharil', translation: true },
    });
    await page.goto('/#/unit/1');
    await page.evaluate(() => document.fonts.ready);
    const book = page.locator('.activity-icon img[src*="/book"]').first();
    await expect(book).toBeVisible();
    await expect(book).toHaveCSS('width', '32px');
    await expect(book).toHaveCSS('height', '32px');
    const geometry = await book.evaluate(el => {
      const icon = el.getBoundingClientRect(), badge = el.parentElement!.getBoundingClientRect();
      return { icon: { x: icon.x, y: icon.y, right: icon.right, bottom: icon.bottom }, badge: { x: badge.x, y: badge.y, right: badge.right, bottom: badge.bottom, width: badge.width, height: badge.height } };
    });
    expect(geometry.badge.width).toBe(48); expect(geometry.badge.height).toBe(48);
    expect(geometry.icon.x).toBeGreaterThan(geometry.badge.x);
    expect(geometry.icon.y).toBeGreaterThan(geometry.badge.y);
    expect(geometry.icon.right).toBeLessThan(geometry.badge.right);
    expect(geometry.icon.bottom).toBeLessThan(geometry.badge.bottom);
    if (width > 760) await expect(page.locator('.mini-badge img').first()).toHaveCSS('width', '24px');
    // Pengubahan ukuran ilustrasi tidak membesarkan ikon status terkunci.
    await expect(page.locator('.activity-icon svg').first()).toHaveCSS('width', '24px');
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    await page.screenshot({ path: `/tmp/midad-card-icons-${width}.png` });
  });
  test(`kompas pilihan mulai ${width}px seimbang dengan label A1`, async ({ page }) => {
    await page.setViewportSize({ width, height });
    await page.goto('/#/welcome');
    await page.locator('.welcome-content > .md-btn').click();
    await page.locator('.welcome-content > .md-btn').click();
    const compass = page.locator('.starting-level > img.icon');
    await expect(compass).toBeVisible();
    await expect(compass).toHaveCSS('width', '32px');
    await expect(compass).toHaveCSS('height', '32px');
    const positions = await compass.evaluate(el => { const a = el.getBoundingClientRect(), b = el.parentElement!.getBoundingClientRect(); return { a: { left: a.left, right: a.right, top: a.top, bottom: a.bottom }, b: { left: b.left, right: b.right, top: b.top, bottom: b.bottom } }; });
    expect(positions.a.left).toBeGreaterThan(positions.b.left); expect(positions.a.right).toBeLessThan(positions.b.right);
    expect(positions.a.top).toBeGreaterThan(positions.b.top); expect(positions.a.bottom).toBeLessThan(positions.b.bottom);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  });
}
