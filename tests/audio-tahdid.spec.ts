import { expect, test } from '@playwright/test';
import type { Page } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { readFileSync } from 'node:fs';
import { createProfile, STORAGE_KEY } from '../app/src/domain/progress';

// Audio soal dengar tes tahdid (t01, t02, t06, t09): klip suara sintetis diputar, label «suara sintetis» tampil, klip gagal jatuh ke suara perangkat/pesan cadangan.
const labels = JSON.parse(readFileSync('app/src/domain/audioLabels.json', 'utf8')) as Record<'label' | 'fallback', { ar: string; id: string; en: string }>;
const CONTINUE = 'مُتَابَعَة';

async function open(page: Page, o: { w?: number; h?: number; scheme?: 'light' | 'dark'; abortClips?: boolean; noVoice?: boolean; translation?: boolean } = {}) {
  const { w = 390, h = 780, scheme = 'light', abortClips = false, noVoice = false, translation = true } = o;
  await page.emulateMedia({ colorScheme: scheme });
  await page.addInitScript(({ abortClips, noVoice }) => {
    const win = window as unknown as { __played: string[]; __spoken: number };
    win.__played = []; win.__spoken = 0;
    HTMLMediaElement.prototype.play = function () { win.__played.push(this.src); return abortClips ? Promise.reject(new DOMException('klip gagal (uji)', 'NotSupportedError')) : Promise.resolve(); };
    HTMLMediaElement.prototype.pause = function () { /* tanpa bunyi */ };
    if ('speechSynthesis' in window) {
      const speak = speechSynthesis.speak.bind(speechSynthesis); speechSynthesis.speak = u => { win.__spoken++; speak(u); };
      if (noVoice) speechSynthesis.getVoices = () => [];
    }
  }, { abortClips, noVoice });
  const profile = { ...createProfile(), onboarded: false, curriculum: 'shaharil', translation, language: 'id' };
  await page.addInitScript(({ key, value }) => { if (!localStorage.getItem(key)) localStorage.setItem(key, JSON.stringify(value)); }, { key: STORAGE_KEY, value: profile });
  await page.setViewportSize({ width: w, height: h });
  await page.goto('/#/welcome');
  for (let i = 0; i < 2; i++) await page.getByRole('button', { name: CONTINUE, exact: true }).click();
  await page.getByRole('button').filter({ hasText: 'Ikut tes tahdid mustawa' }).click();
  await expect(page.locator('.question-body')).toHaveAttribute('data-question-id', 't01');
}
const played = (page: Page) => page.evaluate(() => (window as unknown as { __played: string[] }).__played);
const spoken = (page: Page) => page.evaluate(() => (window as unknown as { __spoken: number }).__spoken);

test('soal dengar tahdid t01: label suara sintetis tampil dan klip placement/t01 diputar (bukan suara perangkat)', async ({ page }) => {
  await open(page);
  const label = page.locator('.audio-controls .audio-label');
  await expect(label).toBeVisible(); await expect(label).toContainText(labels.label.ar);
  await page.locator('.audio-controls .audio-button').first().click();
  await expect.poll(() => played(page)).toEqual(expect.arrayContaining([expect.stringMatching(/\/audio\/placement\/t01/)]));
  expect(await spoken(page)).toBe(0);
});

test('tombol dengar besar (listen-orb) juga memutar klip placement/t01', async ({ page }) => {
  await open(page);
  await page.locator('.listen-orb').click();
  await expect.poll(() => played(page)).toEqual(expect.arrayContaining([expect.stringMatching(/\/audio\/placement\/t01/)]));
});

test('klip tahdid gagal: label hilang dan jatuh ke suara perangkat atau pesan cadangan Arab', async ({ page }) => {
  await open(page, { abortClips: true, noVoice: true });
  await page.locator('.audio-controls .audio-button').first().click();
  await expect(page.locator('.audio-label')).toHaveCount(0);
  await expect(page.locator('.audio-note')).toContainText(labels.fallback.ar);
});

// Batas gulir dokumen: layar >= 740 px tinggi tanpa gulir. Di 320x568 dan 375x667 layar tahdid SUDAH menggulir sebelum ada label (75 dan 55 px, milik tata letak halaman awal); label (termasuk jarak 6 px dari tombol) hanya boleh menambah <= 21 px.
const MAX_DOC_SCROLL: Record<string, number> = { '320x568': 95, '360x740': 0, '375x667': 76 };
for (const [w, h] of [[320, 568], [360, 740], [375, 667]] as const) for (const scheme of ['light', 'dark'] as const) test(`soal dengar tahdid ${w}x${h} (${scheme}): label tampil, gulir dokumen tidak bertambah lebih dari label, axe bersih`, async ({ page }) => {
  await open(page, { w, h, scheme });
  await expect(page.locator('.audio-controls .audio-label')).toBeVisible();
  const g = await page.evaluate(() => { const c = document.querySelector('[data-testid=check-answer]')?.getBoundingClientRect(); return { doc: document.documentElement.scrollHeight - innerHeight, x: document.documentElement.scrollWidth - innerWidth, cek: c ? c.bottom : null }; });
  expect(g.doc).toBeLessThanOrEqual(MAX_DOC_SCROLL[`${w}x${h}`]); expect(g.x).toBeLessThanOrEqual(0);
  const gap = await page.evaluate(() => { const r = (sel: string) => document.querySelector(sel)!.getBoundingClientRect(), b = r('.audio-controls .audio-button'), l = r('.audio-label'), c = r('.answer-choice'); return { toButton: l.top - b.bottom, toChoice: c.top - l.bottom }; });
  expect(gap.toButton, 'label tidak menempel pada tombol dengar/0.75x').toBeGreaterThanOrEqual(6);
  expect(gap.toChoice, 'label tidak menempel pada pilihan').toBeGreaterThanOrEqual(10);
  expect((await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa']).analyze()).violations).toEqual([]);
});
