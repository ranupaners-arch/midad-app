import { expect, test } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { activities, questions, SHAHARIL_UNITS } from '../app/src/domain/content';
import { createProfile, STORAGE_KEY } from '../app/src/domain/progress';

// Aturan konten (keputusan user): tanpa gambar pasangan/bergandengan. Kartu «صَدِيقٌ» (w2-v15) tidak lagi memakai badge dua figur bergandengan.
const unit = SHAHARIL_UNITS[1];
const list = activities(unit);
const act = list.find(a => questions(unit, a, 'id').some(q => q.kind === 'study' && q.word?.audioKey === 'w02/v15'))!;
const index = questions(unit, act, 'id').filter(q => q.kind === 'study').findIndex(q => q.word?.audioKey === 'w02/v15');

test('kartu «صَدِيقٌ»: badge = tangan melambai (satu figur), bukan dua figur bergandengan', async ({ page }) => {
  const done = list.slice(0, list.indexOf(act)).map(a => `u${unit.id}:${a.id}`);
  const profile = { ...createProfile(), onboarded: true, curriculum: 'shaharil', translation: false, rewardedUnits: [1], completedActivities: done };
  await page.addInitScript(({ key, value }) => { if (!localStorage.getItem(key)) localStorage.setItem(key, JSON.stringify(value)); }, { key: STORAGE_KEY, value: profile });
  await page.setViewportSize({ width: 375, height: 760 });
  await page.goto(`/#/unit/${unit.id}/lesson/${act.id}`);
  for (let i = 0; i < index; i++) await page.getByRole('button', { name: 'مُتَابَعَة', exact: true }).click();
  await expect(page.locator('.study-card .study-word')).toHaveText('صَدِيقٌ');
  const badge = page.locator('.study-card .ws-emoji img, .study-card .ws-emoji');
  await expect(badge.first()).toBeVisible();
  const html = await page.locator('.study-card .ws-emoji').first().evaluate(el => el.outerHTML);
  expect(html).toContain('lambai');
  expect(html).not.toContain('teman');
  expect((await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa']).analyze()).violations).toEqual([]);
});
