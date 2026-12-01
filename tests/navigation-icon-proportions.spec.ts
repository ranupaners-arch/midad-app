import { expect, test } from '@playwright/test';
import { createProfile, STORAGE_KEY } from '../app/src/domain/progress';

for (const [width, height] of [[320, 667], [375, 740], [1366, 768]] as const) {
  for (const theme of ['light', 'dark'] as const) {
    test(`navigasi ${width}px ${theme}: ikon seimbang, gambar utuh, target dan label tetap terjangkau`, async ({ page }) => {
      await page.setViewportSize({ width, height });
      await page.emulateMedia({ colorScheme: theme });
      await page.addInitScript(({ key, profile }) => localStorage.setItem(key, JSON.stringify(profile)), {
        key: STORAGE_KEY, profile: { ...createProfile(), onboarded: true, theme, curriculum: 'shaharil', translation: true },
      });
      await page.goto('/#/');
      await page.evaluate(() => document.fonts.ready);
      const nav = page.locator(width <= 760 ? '.mobile-nav' : '.sidebar nav');
      const journey = nav.locator('img[src*="/journey"]');
      await expect(journey).toBeVisible();
      await journey.evaluate((el: HTMLImageElement) => el.decode());
      const geometry = await journey.evaluate((el: HTMLImageElement) => {
        const canvas = document.createElement('canvas'); canvas.width = canvas.height = 256;
        const ctx = canvas.getContext('2d')!; ctx.drawImage(el, 0, 0, 256, 256);
        const data = ctx.getImageData(0, 0, 256, 256).data;
        let top = 256, bottom = -1;
        for (let y = 0; y < 256; y++) for (let x = 0; x < 256; x++) if (data[(y * 256 + x) * 4 + 3] > 24) { top = Math.min(top, y); bottom = Math.max(bottom, y); }
        const r = el.getBoundingClientRect(), scale = Math.max(r.width, r.height) / 256;
        const offset = (256 * scale - r.height) / 2;
        return { visibleHeight: (bottom - top + 1) * scale, inkTop: top * scale - offset, inkBottom: (bottom + 1) * scale - offset, height: r.height };
      });
      expect(geometry.visibleHeight).toBeGreaterThanOrEqual(21);
      expect(geometry.inkTop).toBeGreaterThanOrEqual(0);
      expect(geometry.inkBottom).toBeLessThanOrEqual(geometry.height);
      await expect(journey).toHaveCSS('filter', theme === 'dark' ? 'brightness(1.6)' : 'none');
      for (const link of await nav.locator('a').all()) {
        const box = (await link.boundingBox())!;
        expect(box.width).toBeGreaterThanOrEqual(44); expect(box.height).toBeGreaterThanOrEqual(44);
        for (const icon of await link.locator('.icon').all()) {
          await expect(icon).toHaveCSS('width', '44px'); await expect(icon).toHaveCSS('height', '32px');
        }
      }
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
      await page.screenshot({ path: `/tmp/midad-nav-icons-${width}-${theme}.png` });
      await nav.locator('a[href="#/profile"]').click();
      await expect(page.locator('.profile-screen')).toBeVisible();
    });
  }
}
