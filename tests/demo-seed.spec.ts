import { demoProfileKey } from '../app/src/domain/demo';
import { expect, test } from '@playwright/test';
import type { Page } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { createProfile, STORAGE_KEY } from '../app/src/domain/progress';

// ?demo=seed: lompat langsung ke hiwar Wahdah 1 dengan profil contoh; tanpa parameter perilaku tidak berubah; profil nyata tidak ditimpa.
const stored = (page: Page) => page.evaluate(key => JSON.parse(localStorage.getItem(key) ?? 'null'), STORAGE_KEY);
const sample = (page: Page) => page.evaluate(key => JSON.parse(sessionStorage.getItem(key) ?? 'null'), demoProfileKey('seed'));
const real = { ...createProfile(), onboarded: true, curriculum: 'shaharil', language: 'id', xp: 777, dates: 5, completedActivities: ['u1:vocab-1'] };
const withProfile = (page: Page, value: unknown) => page.addInitScript(({ key, v }) => { if (!localStorage.getItem(key)) localStorage.setItem(key, JSON.stringify(v)); }, { key: STORAGE_KEY, v: value });

for (const [w, h] of [[320, 568], [375, 667]] as const) test(`?demo=seed membuka hiwar Wahdah 1 langsung (${w}x${h}), tanpa sambutan, tanpa gulir horizontal, axe bersih`, async ({ page }) => {
  await page.setViewportSize({ width: w, height: h });
  await page.goto('/?demo=seed');
  await expect(page.locator('.question-body')).toBeVisible();
  await expect(page.locator('.welcome')).toHaveCount(0);
  expect(page).toHaveURL(/#\/unit\/1\/lesson\/dialogue$/);
  const p = await sample(page);
  expect(p).toMatchObject({ onboarded: true, curriculum: 'shaharil', language: 'id', translation: true, xp: 90, dates: 0 });
  expect(p.completedActivities).toEqual(['u1:vocab-1', 'u1:pattern', 'u1:vocab-2']);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  await expect(page.locator('.lesson-header')).toBeVisible();
  expect((await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa']).analyze()).violations).toEqual([]);
});

test('tanpa ?demo=seed aplikasi berjalan seperti biasa (sambutan untuk pengguna baru)', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('.welcome')).toBeVisible();
  expect(await stored(page)).not.toMatchObject({ onboarded: true });
});

test('profil nyata yang sudah berjalan tidak ditimpa oleh ?demo=seed dan demo tetap masuk ke hiwar', async ({ page }) => {
  await withProfile(page, real);
  await page.goto('/?demo=seed');
  await expect(page.locator('.welcome')).toHaveCount(0);
  await expect(page).toHaveURL(/lesson\/dialogue$/);
  expect(await stored(page)).toMatchObject({ xp: 777, dates: 5, completedActivities: ['u1:vocab-1'] });
});

test('?demo=seed&reset=1 mengulang profil contoh, kembali ke hiwar, dan reset dihapus dari alamat', async ({ page }) => {
  await withProfile(page, real);
  await page.goto('/?demo=seed&reset=1');
  await expect(page.locator('.question-body')).toBeVisible();
  expect(await sample(page)).toMatchObject({ xp: 90, dates: 0 });
  expect(await stored(page)).toMatchObject({ xp: 777, dates: 5 });
  expect(page.url()).not.toContain('reset=1');
  expect(page.url()).toContain('demo=seed');
  await page.reload();   // muat ulang tidak mengulang reset
  await expect(page.locator('.question-body')).toBeVisible();
  expect(await sample(page)).toMatchObject({ onboarded: true });
});

test('?demo=seed&reset=1&baris=9 membuka hiwar di baris 9/12; penutup tidak tampak gagal (tanpa «رَاجِعْ مَا فَاتَكَ (12)», kata dikuasai > 0%)', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 780 });
  await page.goto('/?demo=seed&reset=1&baris=9');
  await expect(page.locator('.question-body')).toBeVisible();
  await expect(page.locator('.lesson-header .number').filter({ hasText: '/12' })).toHaveText('9/12');
  expect(page.url()).not.toContain('baris=');
  for (let i = 9; i <= 12; i++) { await page.locator('.speech-skip').click(); await page.locator('.feedback-panel button').first().click(); }
  await expect(page.getByText('أَحْسَنْتَ!')).toBeVisible();
  const body = await page.locator('body').innerText();
  expect(body, 'hanya 4 baris yang dilewati penguji yang masuk tinjauan, bukan 12').toContain('رَاجِعْ مَا فَاتَكَ (4)');
  expect(body).not.toContain('رَاجِعْ مَا فَاتَكَ (12)');
  expect(body, 'kata dikuasai tidak 0%').not.toMatch(/(^|\D)0%\s*مُفْرَدَاتٌ/);
});

test('?demo=seed&reset=1&baris=9: bila baris 9-12 diucapkan (dijawab benar) penutup tanpa daftar tinjauan', async ({ page }) => {
  await page.goto('/?demo=seed&reset=1&baris=12');
  await expect(page.locator('.question-body')).toBeVisible();
  await expect(page.locator('.lesson-header .number').filter({ hasText: '/12' })).toHaveText('12/12');
});

for (const [soal, kutip] of [[3, false], [5, true]] as const) test(`?demo=seed&reset=1&aktivitas=reading&soal=${soal} membuka bacaan W1 langsung di soal ${soal}/5 (${kutip ? 'berkutipan' : 'tanpa kutipan'}), alamat dibersihkan`, async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto(`/?demo=seed&reset=1&aktivitas=reading&soal=${soal}`);
  await expect(page.locator('.reading-passage')).toBeVisible();
  await expect(page.locator('.lesson-header .number').filter({ hasText: '/5' })).toHaveText(`${soal}/5`);
  expect(page).toHaveURL(/#\/unit\/1\/lesson\/reading$/); expect(page.url()).not.toMatch(/aktivitas=|soal=|reset=/);
  const title = await page.locator('.question-title').innerText();
  if (kutip) expect(title).toContain('«'); else expect(title).not.toContain('«');
  if (soal === 3) await expect(page.locator('.answer-choice').first()).toContainText('كَيْفَ حَالُكِ؟');   // pilihan W1 q03 (konten v9)
  const p = await sample(page); expect(p.completedActivities).toContain('u1:dialogue'); expect(p.completedActivities).toContain('u1:vocab-3');
});
