import { expect, test } from '@playwright/test';
import { createProfile, STORAGE_KEY } from '../app/src/domain/progress';

declare global {
  interface Window { vocabularyAudioEvents: { type: string; src: string }[] }
}

test('Kosakataku plays each recording without a device voice and stops the previous clip', async ({ page }) => {
  await page.addInitScript(({ key, profile }) => {
    localStorage.setItem(key, JSON.stringify(profile));
    Object.defineProperty(speechSynthesis, 'getVoices', { value: () => [] });
    window.vocabularyAudioEvents = [];
    Object.defineProperty(window, 'Audio', { value: class {
      constructor(public src: string) {}
      play() { window.vocabularyAudioEvents.push({ type: 'play', src: this.src }); return Promise.resolve(); }
      pause() { window.vocabularyAudioEvents.push({ type: 'pause', src: this.src }); }
    } });
  }, { key: STORAGE_KEY, profile: { ...createProfile(), curriculum: 'shaharil', onboarded: true, rewardedUnits: [1] } });

  await page.goto('/#/unit/2/words');
  const buttons = page.locator('.vocabulary-word button');
  await expect(buttons).toHaveCount(34); // every wahdah 2 word has a recording (v19 added with the wahdah 1 audio branch).
  await expect(page.locator('.vocabulary-audio-note')).toHaveCount(0);
  await buttons.nth(0).click();
  await expect(buttons.nth(0)).toHaveClass(/selected/);
  await buttons.nth(1).click();
  await expect(buttons.nth(0)).not.toHaveClass(/selected/);
  await expect(buttons.nth(1)).toHaveClass(/selected/);
  expect(await page.evaluate(() => window.vocabularyAudioEvents)).toEqual([
    { type: 'play', src: '/src/assets/audio/w02/v01.mp3' },
    { type: 'pause', src: '/src/assets/audio/w02/v01.mp3' },
    { type: 'play', src: '/src/assets/audio/w02/v02.mp3' },
  ]);

  await page.goto('/#/unit/1/words');
  expect(await page.locator('.vocabulary-word button').count()).toBeGreaterThan(0); // wahdah 1 words now have recordings too
  await expect(page.locator('.vocabulary-audio-note')).toHaveCount(0);
  expect(await page.evaluate(() => window.vocabularyAudioEvents.at(-1))).toEqual({ type: 'pause', src: '/src/assets/audio/w02/v02.mp3' });
});
