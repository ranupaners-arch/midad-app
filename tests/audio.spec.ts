import { expect, test } from '@playwright/test';
import type { Page } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { readFileSync } from 'node:fs';

// Audio rekaman W1 (klip lulus, suara sintetis): label dekat tombol putar, klip diputar, fallback bila klip gagal, tanpa klip W3.
const labels = JSON.parse(readFileSync('app/src/domain/audioLabels.json', 'utf8')) as Record<'label' | 'fallback', { ar: string; id: string; en: string }>;
async function open(page: Page, opts: { w?: number; h?: number; scheme?: 'light' | 'dark'; noVoice?: boolean; abortClips?: boolean } = {}) {
  const { w = 390, h = 780, scheme = 'light', noVoice = false, abortClips = false } = opts;
  await page.emulateMedia({ colorScheme: scheme });
  await page.addInitScript(({ noVoice, abortClips }) => {
    const w = window as unknown as { __played: string[]; __spoken: number };
    w.__played = []; w.__spoken = 0;
    const play = HTMLMediaElement.prototype.play; HTMLMediaElement.prototype.play = function () { w.__played.push(this.src); return abortClips ? Promise.reject(new DOMException('klip gagal (uji)', 'NotSupportedError')) : play.call(this); };   // catat klip yang diputar; abortClips: pemutaran klip selalu gagal
    if ('speechSynthesis' in window) {
      const speak = speechSynthesis.speak.bind(speechSynthesis); speechSynthesis.speak = u => { w.__spoken++; speak(u); };
      if (noVoice) speechSynthesis.getVoices = () => [];
    }
  }, { noVoice, abortClips });
  await page.setViewportSize({ width: w, height: h });
  await page.goto('/?demo=seed&reset=1');
  await expect(page.locator('.question-body')).toBeVisible();
}
const played = (page: Page) => page.evaluate(() => (window as unknown as { __played: string[] }).__played);

test('hiwar W1: label «suara sintetis» tampil dekat tombol putar, teks dari tim konten, dan klip rekaman diputar', async ({ page }) => {
  await open(page);
  const label = page.locator('.audio-controls .audio-label');
  await expect(label).toBeVisible(); await expect(label).toContainText(labels.label.ar);
  const lab = await label.evaluate(el => el.getBoundingClientRect().toJSON()), btn = await page.locator('.audio-controls .audio-button').first().evaluate(el => el.getBoundingClientRect().toJSON());
  expect(Math.abs(lab.top - btn.bottom), 'label tepat di bawah tombol putar').toBeLessThan(30);
  await page.locator('.audio-controls .audio-button').first().click();
  await expect.poll(() => played(page)).toEqual(expect.arrayContaining([expect.stringMatching(/\/audio\/w01\/h01/)]));   // klip rekaman, bukan suara perangkat
  expect(await page.evaluate(() => (window as unknown as { __spoken: number }).__spoken), 'tidak memakai suara perangkat').toBe(0);
});

test('bila klip gagal dimuat: label hilang dan jatuh ke suara perangkat atau pesan cadangan Arab dari tim konten', async ({ page }) => {
  await open(page, { abortClips: true });
  await page.locator('.audio-controls .audio-button').first().click();
  await expect(page.locator('.audio-label')).toHaveCount(0);   // yang diputar bukan klip rekaman lagi
  const spoken = await page.evaluate(() => (window as unknown as { __spoken: number }).__spoken);
  if (spoken === 0) await expect(page.locator('.audio-note')).toContainText(labels.fallback.ar);   // tanpa suara perangkat: pesan cadangan
});

test('klip gagal + tanpa suara perangkat: pesan cadangan «الصَّوْتُ غَيْرُ مُتَاحٍ عَلَى هَذَا الْجِهَازِ…» tampil, tombol lewati tetap terjangkau', async ({ page }) => {
  await open(page, { abortClips: true, noVoice: true });
  await page.locator('.audio-controls .audio-button').first().click();
  await expect(page.locator('.audio-note')).toContainText(labels.fallback.ar);
  await expect(page.locator('.speech-skip')).toBeVisible();
});

for (const scheme of ['light', 'dark'] as const) for (const [w, h] of [[320, 568], [360, 740], [375, 667]] as const) test(`label audio ${w}x${h} (${scheme}): tidak menggulirkan layar, tidak menutupi tombol, kontras >= 4.5:1, axe bersih`, async ({ page }) => {
  await open(page, { w, h, scheme });
  const label = page.locator('.audio-controls .audio-label'); await expect(label).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollHeight <= innerHeight + 1), 'dokumen tidak menggulir').toBe(true);
  const box = (sel: string) => page.locator(sel).first().evaluate(el => { const r = el.getBoundingClientRect(); return { t: r.top, b: r.bottom }; });
  const lab = await box('.audio-controls .audio-label'), skip = await box('.speech-skip'), area = await box('.question-content');
  expect(skip.b).toBeLessThanOrEqual(h + 1); expect(lab.b <= skip.t + 1 || skip.b <= lab.t + 1, 'label tidak menutupi tombol lewati').toBe(true);
  expect(lab.t).toBeGreaterThanOrEqual(area.t - 1); expect(lab.b, 'label terlihat penuh di area soal').toBeLessThanOrEqual(area.b + 1);
  // skala tipografi baru (#4447ffa dkk.) membuat area soal hiwar sedikit lebih tinggi dari layar kecil: area soal boleh meluap SELAMA satu area gulir (label tetap terlihat penuh, dicek di atas)
  const flow = await page.locator('.question-content').evaluate(el => ({ over: el.scrollHeight - el.clientHeight, overflowY: getComputedStyle(el).overflowY }));
  if (flow.over > 1) expect(flow.overflowY, 'area soal yang meluap harus bisa digulir').toMatch(/auto|scroll/);
  const px = await label.evaluate(el => parseFloat(getComputedStyle(el).fontSize)); expect(px, 'huruf label >= 13 px').toBeGreaterThanOrEqual(13);
  expect((await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa']).analyze()).violations).toEqual([]);
});
