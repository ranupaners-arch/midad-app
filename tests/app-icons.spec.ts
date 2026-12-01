import { test, expect } from '@playwright/test';
import { readFileSync } from 'node:fs';

const root = 'design-system/assets/logo';
const app = readFileSync(`${root}/midad-app-icon.svg`, 'utf8');
const maskable = readFileSync(`${root}/midad-app-icon-maskable.svg`, 'utf8');
const favicon = app.replaceAll('#E9B949', '#F6D683');
const dataUrl = (svg: string) => `data:image/svg+xml;base64,${Buffer.from(svg).toString('base64')}`;

test('SVG dan ekspor web memakai master kepala Hudhud', () => {
  expect(readFileSync('app/public/icon.svg', 'utf8')).toBe(app);
  expect(readFileSync('app/public/icon-maskable.svg', 'utf8')).toBe(maskable);
  for (const file of ['app/public/favicon.svg', `${root}/midad-favicon-tile.svg`, `${root}/web/favicon.svg`]) expect(readFileSync(file, 'utf8')).toBe(favicon);
  for (const [pub, web] of [['icon-192.png', 'icon-192.png'], ['icon-512.png', 'icon-512.png'], ['icon-maskable-512.png', 'maskable-512.png'], ['apple-touch-icon.png', 'apple-touch-icon.png'], ['favicon-16.png', 'favicon-16.png'], ['favicon-32.png', 'favicon-32.png'], ['favicon.ico', 'favicon.ico']]) {
    expect(readFileSync(`app/public/${pub}`).equals(readFileSync(`${root}/web/${web}`)), pub).toBe(true);
  }
});

test('ikon landing sama dengan ikon aplikasi', () => {
  for (const file of ['icon.svg', 'icon-192.png', 'icon-512.png', 'apple-touch-icon.png']) {
    expect(readFileSync(`landing/public/${file}`).equals(readFileSync(`app/public/${file}`)), file).toBe(true);
  }
});

test('PNG PWA, Apple, dan favicon sesuai master kepala SVG', async ({ page }) => {
  await page.goto('/#/welcome');
  const cases: [string, number, string][] = [
    ['icon-192.png', 192, app], ['icon-512.png', 512, app], ['icon-maskable-512.png', 512, maskable],
    ['apple-touch-icon.png', 180, app.replace(' rx="56"', '')],
    ['favicon-16.png', 16, favicon], ['favicon-32.png', 32, favicon],
  ];
  for (const [file, size, svg] of cases) {
    const difference = await page.evaluate(async ({ file, size, master }) => {
      const load = async (url: string) => { const img = new Image(); img.src = url; await img.decode(); return img; };
      const pixels = (img: HTMLImageElement) => { const canvas = document.createElement('canvas'); canvas.width = canvas.height = size; const ctx = canvas.getContext('2d')!; ctx.drawImage(img, 0, 0, size, size); return ctx.getImageData(0, 0, size, size).data; };
      const img = await load(`/${file}`), expected = pixels(await load(master)), actual = pixels(img);
      let different = 0;
      for (let i = 0; i < actual.length; i += 4) if (Math.max(...[0, 1, 2, 3].map(c => Math.abs(actual[i + c] - expected[i + c]))) > 20) different++;
      return { ratio: different / (size * size), width: img.naturalWidth, height: img.naturalHeight };
    }, { file, size, master: dataUrl(svg) });
    expect(difference.width, file).toBe(size); expect(difference.height, file).toBe(size);
    expect(difference.ratio, file).toBeLessThan(.025);
  }
});

test('logo maskable berada dalam lingkaran aman dan latar Apple penuh', async ({ page }) => {
  await page.goto('/#/welcome');
  const geometry = await page.evaluate(async () => {
    const pixels = async (file: string, size: number) => { const image = new Image(); image.src = `/${file}`; await image.decode(); const canvas = document.createElement('canvas'); canvas.width = canvas.height = size; const ctx = canvas.getContext('2d')!; ctx.drawImage(image, 0, 0); return ctx.getImageData(0, 0, size, size).data; };
    const p = await pixels('icon-maskable-512.png', 512); let furthest = 0;
    for (let y = 0; y < 512; y++) for (let x = 0; x < 512; x++) {
      const i = (y * 512 + x) * 4;
      if (Math.abs(p[i] - 15) + Math.abs(p[i + 1] - 118) + Math.abs(p[i + 2] - 110) > 80) furthest = Math.max(furthest, Math.hypot(x - 256, y - 256));
    }
    const apple = await pixels('apple-touch-icon.png', 180);
    return { furthest, appleCorner: [...apple.slice(0, 4)], maskableCorner: [...p.slice(0, 4)] };
  });
  expect(geometry.furthest).toBeLessThanOrEqual(512 * .4);
  expect(geometry.maskableCorner).toEqual([15, 118, 110, 255]);
  expect(geometry.appleCorner).toEqual([15, 118, 110, 255]);
});
