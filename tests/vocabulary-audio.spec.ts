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
  await expect(buttons).toHaveCount(33); // v19 has no recording yet; the other 33 words do.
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
  await expect(page.locator('.vocabulary-word button')).toHaveCount(0);
  await expect(page.locator('.vocabulary-audio-note')).toBeVisible();
  expect(await page.evaluate(() => window.vocabularyAudioEvents.at(-1))).toEqual({ type: 'pause', src: '/src/assets/audio/w02/v02.mp3' });
});
