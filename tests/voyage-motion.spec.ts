import { expect, test } from '@playwright/test';
import { createProfile, STORAGE_KEY } from '../app/src/domain/progress';

test('kapal mengikuti lengkungan sepanjang perjalanan, termasuk setelah aplikasi lama terbuka', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.setViewportSize({ width: 375, height: 740 });
  await page.addInitScript(({ key, profile }) => localStorage.setItem(key, JSON.stringify(profile)), {
    key: STORAGE_KEY, profile: { ...createProfile(), onboarded: true, curriculum: 'shaharil' },
  });
  await page.goto('/#/');
  await page.waitForTimeout(3800);
  await page.evaluate(() => { location.hash = '/demo/oman'; });
  await expect(page.locator('animateMotion')).toHaveCount(1);
  const samples = await page.locator('.md-lvl__map').evaluate(el => {
    const svg = el as unknown as SVGSVGElement;
    const motion = svg.querySelector('animateMotion') as SVGAnimateMotionElement;
    const rider = svg.querySelector('.lv-rider') as SVGGElement;
    const leg = svg.querySelector('path[id]') as SVGPathElement;
    svg.pauseAnimations();
    const start = motion.getStartTime(), duration = motion.getSimpleDuration();
    return [.001, .25, .5, .75, 1, 1.1].map(progress => {
      svg.setCurrentTime(start + duration * progress);
      const position = svg.getCTM()!.inverse().multiply(rider.getCTM()!);
      const expected = leg.getPointAtLength(leg.getTotalLength() * Math.min(progress, 1));
      return { x: position.e, y: position.f, error: Math.hypot(position.e - expected.x, position.f - expected.y) };
    });
  });
  for (const sample of samples) expect(sample.error).toBeLessThan(2);
  expect(samples[2].x).toBeLessThan(150); // tikungan di kiri, bukan garis lurus antartitik
  expect(samples.at(-1)!.x).toBeCloseTo(320);
  expect(samples.at(-1)!.y).toBeCloseTo(140);
  await expect(page.locator('.lv-rider .vh-waves')).toBeHidden();
  const wave = page.locator('.lv-waves path').first();
  await expect(wave).toHaveCSS('animation-name', 'lv-sea-drift');
  const before = await wave.evaluate(el => getComputedStyle(el).transform);
  await expect.poll(() => wave.evaluate(el => getComputedStyle(el).transform)).not.toBe(before);
  await expect(page.locator('.lv-rider .vh-boat')).toHaveCSS('animation-name', 'lv-rock');
});

test('reduced motion menghentikan laut dan kapal di tujuan', async ({ page }) => {
  await page.addInitScript(({ key, profile }) => localStorage.setItem(key, JSON.stringify(profile)), {
    key: STORAGE_KEY, profile: { ...createProfile(), onboarded: true },
  });
  await page.goto('/#/demo/oman');
  await expect(page.locator('.lv-rider')).toHaveAttribute('transform', 'translate(320 140)');
  await expect(page.locator('animateMotion')).toHaveCount(0);
  await expect(page.locator('.lv-waves path').first()).toHaveCSS('animation-name', 'none');
  await expect(page.locator('.lv-rider .vh-boat')).toHaveCSS('animation-name', 'none');
  await expect(page.locator('.lv-rider .vh-waves')).toBeHidden();
});
