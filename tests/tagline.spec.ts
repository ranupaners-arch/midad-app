import { expect, test } from '@playwright/test';
import type { Page } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { createProfile, STORAGE_KEY } from '../app/src/domain/progress';

// Tagline sambutan «أَبْحِرْ مَعَ الْهُدْهُدِ» (dipilih user): di bawah judul, tidak menimpa logo/langkah, disembunyikan di layar pendek, tanpa gulir.
const TAGLINE = 'أَبْحِرْ مَعَ الْهُدْهُدِ';
async function open(page: Page, w: number, h: number, scheme: 'light' | 'dark', translation = false) {
  await page.emulateMedia({ colorScheme: scheme });
  await page.addInitScript(({ key, value }) => { if (!localStorage.getItem(key)) localStorage.setItem(key, JSON.stringify(value)); }, { key: STORAGE_KEY, value: { ...createProfile(), onboarded: false, curriculum: 'shaharil', translation, language: 'id' } });
  await page.setViewportSize({ width: w, height: h });
  await page.goto('/#/welcome');
  await expect(page.locator('#main-title')).toBeVisible();
}
const rect = (page: Page, sel: string) => page.locator(sel).first().evaluate(el => { const r = el.getBoundingClientRect(); return { t: r.top, b: r.bottom, l: r.left, r: r.right }; });
const lum = (rgb: number[]) => { const [r, g, b] = rgb.map(v => { const s = v / 255; return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4; }); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
const ratio = (a: number[], b: number[]) => { const [hi, lo] = [lum(a), lum(b)].sort((p, q) => q - p); return (hi + 0.05) / (lo + 0.05); };
const rgb = (s: string) => (s.match(/[\d.]+/g) ?? []).slice(0, 3).map(Number);

for (const scheme of ['light', 'dark'] as const) {
  for (const [w, h] of [[360, 740], [375, 812], [390, 844]] as const) for (const translation of [false, true]) test(`tagline tampil di bawah judul ${w}x${h} (${scheme}, terjemahan ${translation ? 'nyala' : 'mati'}): teks persis, tidak menimpa logo/langkah, tanpa gulir, kontras >= 4.5:1`, async ({ page }) => {
    await open(page, w, h, scheme, translation);
    const tag = page.locator('.welcome-tagline');
    await expect(tag).toBeVisible(); await expect(tag.locator('span[lang=ar]')).toHaveText(TAGLINE);
    if (translation) await expect(tag).toContainText('Berlayarlah bersama Hudhud');
    const title = await rect(page, '#main-title'), t = await rect(page, '.welcome-tagline'), logo = await rect(page, '.welcome-header .logo'), steps = await rect(page, '.onboarding-step'), fs = await rect(page, '.language-fieldset');
    expect(t.t, 'di bawah judul').toBeGreaterThanOrEqual(title.b - 1); expect(t.b, 'di atas pilihan bahasa').toBeLessThanOrEqual(fs.t + 1);
    expect(t.t, 'di bawah logo dan langkah').toBeGreaterThan(Math.max(logo.b, steps.b)); expect(t.l).toBeGreaterThanOrEqual(0); expect(t.r).toBeLessThanOrEqual(w);
    expect(await page.evaluate(() => document.documentElement.scrollHeight <= innerHeight + 1), 'tanpa gulir vertikal').toBe(true);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    const fg = rgb(await tag.evaluate(el => getComputedStyle(el).color)), bg = rgb(await page.locator('.welcome').evaluate(el => { let n: Element | null = el; while (n) { const c = getComputedStyle(n).backgroundColor; if (c && c !== 'rgba(0, 0, 0, 0)' && c !== 'transparent') return c; n = n.parentElement; } return 'rgb(255,255,255)'; }));
    expect(ratio(fg, bg), 'kontras tagline').toBeGreaterThanOrEqual(4.5);
    expect((await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa']).analyze()).violations).toEqual([]);
  });
  for (const [w, h] of [[320, 568], [375, 667], [360, 640]] as const) test(`tagline disembunyikan di layar pendek ${w}x${h} (${scheme}): sambutan tidak menggulir dan logo/langkah utuh`, async ({ page }) => {
    await open(page, w, h, scheme);
    await expect(page.locator('.welcome-tagline')).toBeHidden();
    expect(await page.evaluate(() => document.documentElement.scrollHeight <= innerHeight + 1), 'tanpa gulir vertikal').toBe(true);
    await expect(page.locator('.welcome-header .logo')).toBeVisible();
  });
}
test('tagline hanya di langkah pertama sambutan', async ({ page }) => {
  await open(page, 375, 812, 'light');
  await expect(page.locator('.welcome-tagline')).toBeVisible();
  await page.getByRole('button', { name: 'مُتَابَعَة', exact: true }).click();
  await expect(page.locator('.welcome-tagline')).toHaveCount(0);
});
