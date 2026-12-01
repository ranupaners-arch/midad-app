import { expect, test } from '@playwright/test';
import { createProfile, STORAGE_KEY } from '../app/src/domain/progress';

const routes = ['/', '/unit/1', '/unit/1/words', '/profile', '/wardrobe', '/review', '/summary', '/map'];
for (const [width, height] of [[375, 740], [1366, 768]] as const) {
  test(`judul dan card memakai peran yang sama antarhalaman (${width}px)`, async ({ page }) => {
    await page.setViewportSize({ width, height });
    await page.addInitScript(({ key, profile }) => localStorage.setItem(key, JSON.stringify(profile)), {
      key: STORAGE_KEY, profile: { ...createProfile(), onboarded: true, curriculum: 'shaharil', translation: true, rewardedUnits: [1, 2, 3] },
    });
    for (const route of routes) {
      await page.goto(`/#${route}`);
      const heading = page.locator('#main-title');
      await expect(heading).toBeVisible();
      await page.evaluate(() => document.fonts.ready);
      await expect(heading, route).toHaveCSS('font-size', '28px');
      await expect(heading, route).toHaveCSS('line-height', '42px');
      const sections = page.locator('.screen h2, .station-title, .summary-unit-title h3');
      for (const section of await sections.all()) await expect(section, route).toHaveCSS('font-size', '22px');
      const buttons = page.locator('.md-btn');
      for (const button of await buttons.all()) await expect(button, route).toHaveCSS('font-size', '17px');
      const labels = page.locator('.activity-info > b, .mastery-card b, .review-card b');
      for (const label of await labels.all()) await expect(label, route).toHaveCSS('font-size', '17px');
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), route).toBe(true);
      if (route === '/profile') await page.screenshot({ path: `/tmp/midad-typography-profile-${width}.png` });
      if (route === '/unit/1') await page.screenshot({ path: `/tmp/midad-typography-unit-${width}.png` });
    }
  });
}

test('judul onboarding konsisten pada tiga slide dan ikut menyesuaikan layar pendek', async ({ page }) => {
  await page.setViewportSize({ width: 1366, height: 768 });
  await page.goto('/#/welcome');
  for (let step = 0; step < 3; step++) {
    await expect(page.locator('#main-title')).toHaveCSS('font-size', '28px');
    if (step > 0) await expect(page.locator('#main-title .translation')).toHaveCSS('font-size', '15px');
    if (step < 2) await page.locator('.welcome-content > .md-btn').click();
  }
  await page.setViewportSize({ width: 900, height: 500 });
  await expect(page.locator('#main-title')).toHaveCSS('font-size', '24px');
  expect(await page.evaluate(() => document.documentElement.scrollHeight <= innerHeight + 1)).toBe(true);
});

test('skala antarmuka mengikuti pembesaran teks browser', async ({ page }) => {
  await page.goto('/#/welcome');
  await expect(page.locator('#main-title')).toBeVisible();
  await page.addStyleTag({ content: 'html { font-size: 150%; }' });
  await expect(page.locator('#main-title')).toHaveCSS('font-size', '42px');
  await expect(page.locator('.welcome-content > .md-btn')).toHaveCSS('font-size', '25.5px');
});

test('Rihlati dan Hisaby merender Readex Pro untuk judul, isi, dan navigasi', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 740 });
  await page.addInitScript(({ key, profile }) => localStorage.setItem(key, JSON.stringify(profile)), {
    key: STORAGE_KEY, profile: { ...createProfile(), onboarded: true, curriculum: 'shaharil', translation: true },
  });
  const cdp = await page.context().newCDPSession(page);
  await cdp.send('DOM.enable');
  await cdp.send('CSS.enable');
  for (const route of ['/', '/profile']) {
    await page.goto(`/#${route}`);
    await expect(page.locator('#main-title')).toBeVisible();
    await page.evaluate(() => document.fonts.ready);
    const { root } = await cdp.send('DOM.getDocument');
    for (const selector of ['#main-title span[lang=ar]', '.mobile-nav a > span', route === '/' ? '#region-title' : '.setting-row > span > span[lang=ar]']) {
      const { nodeId } = await cdp.send('DOM.querySelector', { nodeId: root.nodeId, selector });
      expect(nodeId, selector).toBeGreaterThan(0);
      const { fonts } = await cdp.send('CSS.getPlatformFontsForNode', { nodeId });
      const rendered = fonts.filter(font => font.glyphCount > 0);
      expect(rendered.length, selector).toBeGreaterThan(0);
      for (const font of rendered) expect(font.familyName, selector).toMatch(/^Readex Pro(?: |$)/);
    }
    await expect(page.locator('#main-title')).toHaveCSS('font-size', '28px');
    await expect(page.locator('#main-title .translation')).toHaveCSS('font-family', /Nunito/);
  }
});

for (const [width, height] of [[320, 667], [375, 740], [1366, 768]] as const) {
  test(`label antarmuka memakai Readex dan skala label tunggal (${width}px)`, async ({ page }) => {
    await page.setViewportSize({ width, height });
    await page.addInitScript(({ key, profile }) => localStorage.setItem(key, JSON.stringify(profile)), {
      key: STORAGE_KEY, profile: { ...createProfile(), onboarded: true, curriculum: 'shaharil', translation: true, rewardedUnits: [1, 2, 3] },
    });
    const cdp = await page.context().newCDPSession(page);
    await cdp.send('DOM.enable'); await cdp.send('CSS.enable');
    const readex = async (selector: string, size: string) => {
      const target = page.locator(selector).first();
      await expect(target).toBeVisible();
      await page.evaluate(() => document.fonts.ready);
      await expect(target).toHaveCSS('font-size', size);
      const { root } = await cdp.send('DOM.getDocument');
      const { nodeId } = await cdp.send('DOM.querySelector', { nodeId: root.nodeId, selector });
      const { fonts } = await cdp.send('CSS.getPlatformFontsForNode', { nodeId });
      const rendered = fonts.filter(f => f.glyphCount > 0);
      expect(rendered.length).toBeGreaterThan(0);
      for (const font of rendered) expect(font.familyName).toMatch(/^Readex Pro(?: |$)/);
    };
    await page.goto('/#/wardrobe');
    await readex('.animal-picker b', '17px');
    await readex('.customization-option > b', '17px');
    await expect(page.locator('.customization-tabs > button').first()).toHaveCSS('font-size', '17px');
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    // Nama panjang boleh membungkus, tetapi tetap berada di dalam kartu.
    const namesFit = await page.locator('.animal-picker b').evaluateAll(items => items.every(el => {
      const range = document.createRange(); range.selectNodeContents(el);
      const card = el.closest('label')!.getBoundingClientRect();
      return [...range.getClientRects()].every(r => r.left >= card.left - 1 && r.right <= card.right + 1);
    }));
    expect(namesFit).toBe(true);
    await page.goto('/#/demo/oman');
    await readex('.oman-label > span[lang=ar]', '17px');
    await readex('.oman-vocab h3 > span[lang=ar]', '22px');
    await expect(page.locator('.oman-word').first()).toHaveCSS('font-family', /Noto Naskh Arabic/);
    await page.goto('/#/profile');
    await readex('.profile-stats > div > span', '13px');
    await page.goto('/#/unit/1');
    await expect(page.locator('.activity-info .small-label .number').first()).toHaveCSS('font-family', /Nunito/);
    await page.goto('/?demo=seed&reset=1&aktivitas=reading');
    await readex('.reading-listen-main .on', '17px');
    if (width === 320) await readex('.reading-listen-ai', '13px');
    else await readex('.reading-caption .reading-ai', '13px');
    await expect(page.locator('.reading-text .reading-line > p').first()).toHaveCSS('font-family', /Noto Naskh Arabic/);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    const bounds = await page.locator('.reading-listen').boundingBox();
    expect(bounds!.x).toBeGreaterThanOrEqual(0);
    expect(bounds!.x + bounds!.width).toBeLessThanOrEqual(width);
  });
}
