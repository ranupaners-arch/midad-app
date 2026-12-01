import { expect, test } from '@playwright/test';
import { activities, questions, SHAHARIL_UNITS } from '../app/src/domain/content';
import { createProfile, STORAGE_KEY } from '../app/src/domain/progress';

for (const [index, speaker] of [[0, 'نُور'], [1, 'نُور'], [2, 'مُوسَى']] as const) {
  for (const width of [320, 390]) {
    test(`reading ${index + 1}: named speaker, readable paragraphs at ${width}px`, async ({ page }) => {
      const unit = SHAHARIL_UNITS[index];
      const reading = activities(unit).find(a => a.kind === 'reading')!;
      const bank = questions(unit, reading, 'id');
      const profile = { ...createProfile(), onboarded: true, curriculum: 'shaharil', translation: true,
        rewardedUnits: [1, 2], theme: width === 390 ? 'dark' : 'light',
        completedActivities: activities(unit).slice(0, activities(unit).indexOf(reading)).map(a => `u${unit.id}:${a.id}`),
        session: { unitId: unit.id, activityId: reading.id, questionVersion: 2, cursor: 0, answers: [], hintAt: null } };
      await page.setViewportSize({ width, height: width === 320 ? 568 : 844 });
      await page.addInitScript(({ key, value }) => localStorage.setItem(key, JSON.stringify(value)), { key: STORAGE_KEY, value: profile });
      await page.goto(`/?demo=0#/unit/${unit.id}/lesson/reading`);
      await expect(page.locator('.question-body')).toHaveAttribute('data-question-id', bank[0].id);
      const card = page.locator('.reading-passage');
      await expect(card.locator('.reading-people dd b').first()).toHaveText(speaker);
      await expect(card.locator('.reading-people dd')).toHaveCount(index === 0 ? 2 : 1);
      if (index === 0) await expect(card.locator('.reading-people dd b').nth(1)).toHaveText('يُوكِي');
      await expect(card.locator('.reading-line > p')).toHaveText(unit.readingContent!.lines.map(l => `${unit.readingContent!.speaker.ar}: ${l.ar}`));
      await expect(card.locator('.reading-line > .translation')).toHaveCount(unit.readingContent!.lines.length);
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
      await expect(page.getByTestId('check-answer')).toBeInViewport();
      await page.screenshot({ path: `/tmp/reading-presentation-${unit.id}-${width}.png` });
    });
  }
}
