import { expect, test } from '@playwright/test';
import { createProfile, STORAGE_KEY } from '../app/src/domain/progress';

test('Akun membuka demo terpisah, mempertahankan sesi saat refresh, dan kembali ke profil asli', async ({ page }) => {
  const real = { ...createProfile(), onboarded: true, curriculum: 'shaharil', xp: 777 };
  await page.addInitScript(({ key, real }) => {
    if (!localStorage.getItem(key)) localStorage.setItem(key, JSON.stringify(real));
  }, { key: STORAGE_KEY, real });
  await page.setViewportSize({ width: 375, height: 740 });
  await page.goto('/#/profile');
  await expect(page.locator('.profile-screen')).toBeVisible();
  const realProfile = () => page.evaluate(key => localStorage.getItem(key), STORAGE_KEY);
  const before = await realProfile();
  await page.getByRole('link', { name: /Mulai demo baru/ }).click();
  await expect(page.locator('.welcome')).toBeVisible();
  await page.reload();
  await expect(page.locator('.welcome')).toBeVisible();
  await page.getByRole('link', { name: 'Keluar dari demo', exact: true }).click();
  await expect(page.locator('.profile-screen')).toBeVisible();
  await expect.poll(realProfile).toBe(before);
  await page.getByRole('link', { name: /Jelajahi semua/ }).click();
  await expect(page.locator('.demo-session-banner')).toBeVisible();
  await page.evaluate(() => { location.hash = '/unit/3/lesson/vocab-1'; });
  await expect(page.locator('.question-body')).toBeVisible();
  await page.getByRole('button', { name: 'مُتَابَعَة', exact: true }).click();
  const question = await page.locator('.question-body').getAttribute('data-question-id');
  await page.reload();
  await expect(page.locator('.question-body')).toHaveAttribute('data-question-id', question!);
  await expect.poll(realProfile).toBe(before);
  await page.getByRole('link', { name: 'Keluar dari demo', exact: true }).click();
  await expect(page.locator('.profile-screen')).toBeVisible();
  await expect.poll(realProfile).toBe(before);
});

test('demo dari awal menjalankan onboarding dan aturan penguncian standar', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 568 });
  await page.goto('/?demo=journey#/welcome');
  for (let step = 0; step < 2; step++) await page.locator('.welcome-content > .md-btn').click();
  await page.getByRole('button', { name: 'اِبْدَأْ', exact: true }).click();
  await expect(page.locator('.journey-screen')).toBeVisible();
  await page.evaluate(() => { location.hash = '/unit/2/lesson/vocab-1'; });
  await expect(page.locator('.journey-screen')).toBeVisible();
  await expect(page).toHaveURL(/#\/$/);
  expect(await page.evaluate(key => localStorage.getItem(key), STORAGE_KEY)).toBeNull();
});
