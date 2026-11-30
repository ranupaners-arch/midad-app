import { expect, test } from '@playwright/test';
import type { Page } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { createProfile, localDay, STORAGE_KEY } from '../app/src/domain/progress';
import { SHAHARIL_UNITS } from '../app/src/domain/content';

const sizes = [[320, 568], [360, 640], [384, 725], [430, 932]] as const;
const states = [
  { translation: false, language: 'id' },
  { translation: true, language: 'id' },
  { translation: true, language: 'en' },
] as const;

async function open(page: Page, changes = {}) {
  const profile = { ...createProfile(), onboarded: true, curriculum: 'shaharil', dates: 120, xp: 310, ...changes };
  await page.addInitScript(({ key, profile }) => {
    if (!localStorage.getItem(key)) localStorage.setItem(key, JSON.stringify(profile));
  }, { key: STORAGE_KEY, profile });
  await page.goto('/#/profile');
  await page.evaluate(() => document.fonts.ready);
}

async function noOverflow(page: Page) {
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth
    && document.documentElement.scrollHeight <= innerHeight + 1)).toBe(true);
}

async function reachable(page: Page, selector: string) {
  await expect(page.locator(selector).first()).toBeVisible();
  expect(await page.locator(selector).evaluateAll(elements => elements.every(el => {
    const r = el.getBoundingClientRect(), hit = document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2);
    return r.top >= 0 && r.bottom <= innerHeight + 1 && r.left >= 0 && r.right <= innerWidth + 1
      && !!hit && el.contains(hit);
  }))).toBe(true);
}

for (const [width, height] of sizes) for (const theme of ['light', 'dark'] as const) for (const state of states) {
  test(`account ${width}x${height} ${theme} translation ${state.translation ? state.language : 'off'}: readable stats, flowing companion help, pinned navigation`, async ({ page }) => {
    await page.setViewportSize({ width, height });
    await open(page, { ...state, theme,
      activityDays: Array.from({ length: 365 }, (_, i) => localDay(new Date(Date.now() - i * 86400000))),
      mastery: Object.fromEntries(SHAHARIL_UNITS.flatMap(u => u.words.map(w => [w.idKey, 3]))),
    });
    await noOverflow(page);
    expect(await page.locator('.profile-stats > div').evaluateAll(cells => cells.every(cell => {
      const button = cell.querySelector('button'); if (!button) return true;
      const range = document.createRange(); range.selectNodeContents(cell.querySelector('b')!);
      const a = range.getBoundingClientRect(), b = button.getBoundingClientRect();
      return a.right <= b.left || a.left >= b.right || a.bottom <= b.top || a.top >= b.bottom;
    }))).toBe(true);
    expect(await page.locator('.settings-card:has(> .card-info)').evaluateAll(sections => sections.every(section => {
      const range = document.createRange(); range.selectNodeContents(section.querySelector('h2')!);
      const heading = range.getBoundingClientRect(), button = section.querySelector('.card-info')!.getBoundingClientRect();
      return heading.right <= button.left || heading.left >= button.right || heading.bottom <= button.top || heading.top >= button.bottom;
    }))).toBe(true);
    const nav = await page.locator('.mobile-nav').boundingBox();
    await page.locator('.profile-companion').click();
    await expect(page.locator('.profile-hero .companion-bubble')).toBeVisible();
    expect(await page.evaluate(() => document.querySelector('.profile-hero .companion-bubble')!.getBoundingClientRect().bottom
      <= document.querySelector('.profile-stats')!.getBoundingClientRect().top)).toBe(true);
    await page.keyboard.press('Escape');
    await page.locator('#main-content').evaluate(el => { el.scrollTop = el.scrollHeight; });
    expect(await page.locator('.mobile-nav').boundingBox()).toEqual(nav);
    await reachable(page, '.mobile-nav a');
    await noOverflow(page);
  });
}

for (const [width, height] of sizes) test(`account ${width}x${height}: large text keeps settings and confirmation actions usable`, async ({ page }) => {
  await page.setViewportSize({ width, height });
  await open(page, { translation: true, language: 'en' });
  await page.addStyleTag({ content: 'html { font-size: 150%; }' });
  await page.locator('#theme').selectOption('dark');
  await page.locator('#translation-language').selectOption('id');
  await page.locator('.setting-row input[type=checkbox]').uncheck();
  const saved = await page.evaluate(key => JSON.parse(localStorage.getItem(key)!), STORAGE_KEY);
  expect([saved.theme, saved.language, saved.sound]).toEqual(['dark', 'id', false]);
  await noOverflow(page);
  await page.locator('.reset-button').click();
  await reachable(page, 'dialog[open] .account-dialog-actions button');
  const before = await page.evaluate(key => localStorage.getItem(key), STORAGE_KEY);
  await page.getByRole('button', { name: 'اِحْتَفِظْ بِتَقَدُّمِي', exact: true }).click();
  expect(await page.evaluate(key => localStorage.getItem(key), STORAGE_KEY)).toBe(before);
  await page.reload();
  await expect(page.locator('#theme')).toHaveValue('dark');
  await expect(page.locator('#translation-language')).toHaveValue('id');
  await expect(page.locator('.setting-row input[type=checkbox]')).not.toBeChecked();
});

test('account data: export, reject damaged files, cancel/confirm import, and cancel/confirm reset', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 568 });
  await open(page, { dates: 60, xp: 125, translation: true });
  const exported = page.waitForEvent('download');
  await page.getByRole('button', { name: 'حِفْظُ نُسْخَةٍ', exact: true }).click();
  const stream = await (await exported).createReadStream(); if (!stream) throw new Error('Missing backup download');
  const chunks: Buffer[] = []; for await (const chunk of stream) chunks.push(Buffer.from(chunk));
  expect(JSON.parse(Buffer.concat(chunks).toString()).dates).toBe(60);
  for (const content of ['{bad', '{"hello":"world"}', '{"version":999}', ' '.repeat(200001)]) {
    await page.locator('input[type=file]').setInputFiles({ name: 'invalid.json', mimeType: 'application/json', buffer: Buffer.from(content) });
    await expect(page.locator('.profile-screen [role=status]')).toContainText('تَعَذَّرَ قِرَاءَةُ الْمِلَفِ');
    await expect(page.locator('dialog[open]')).toHaveCount(0);
  }
  const restored = { ...createProfile(), onboarded: true, curriculum: 'shaharil', dates: 90, xp: 150 };
  const upload = () => page.locator('input[type=file]').setInputFiles({ name: 'backup.json', mimeType: 'application/json', buffer: Buffer.from(JSON.stringify(restored)) });
  await upload();
  await reachable(page, 'dialog[open] .account-dialog-actions button');
  await page.getByRole('button', { name: 'إِلْغَاءٌ', exact: true }).click();
  expect(await page.evaluate(key => JSON.parse(localStorage.getItem(key)!).dates, STORAGE_KEY)).toBe(60);
  await upload();
  await page.getByRole('button', { name: 'اسْتَعِدْ النُّسْخَةَ', exact: true }).click();
  await expect(page.locator('.journey-screen')).toBeVisible();
  expect(await page.evaluate(key => JSON.parse(localStorage.getItem(key)!).dates, STORAGE_KEY)).toBe(90);
  await page.goto('/#/profile');
  await page.locator('.reset-button').click();
  await page.getByRole('button', { name: 'احْذِفْ وَابْدَأْ مِنْ جَدِيدٍ', exact: true }).click();
  await expect(page.locator('.welcome')).toBeVisible();
});

for (const theme of ['light', 'dark'] as const) test(`account accessibility ${theme}: page, companion help and reset dialog`, async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 568 });
  await open(page, { theme, translation: true });
  const audit = async () => expect((await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa']).analyze()).violations).toEqual([]);
  await audit();
  await page.locator('.profile-companion').click(); await audit();
  await page.keyboard.press('Escape');
  await page.locator('.reset-button').click(); await audit();
});
