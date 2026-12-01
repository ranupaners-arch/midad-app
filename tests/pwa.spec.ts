import { test, expect } from '@playwright/test';
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { readdirSync } from 'node:fs';
import { resolve, extname, sep } from 'node:path';
import type { Page } from '@playwright/test';
import { createProfile, STORAGE_KEY } from '../app/src/domain/progress';
import { activities, questions, SHAHARIL_UNITS, UNITS } from '../app/src/domain/content';
import { sceneFor } from '../app/src/domain/scenes';
import AxeBuilder from '@axe-core/playwright';

async function prepare(page: Page, changes = {}) {
  await page.addInitScript(({ key, value }) => { if (!localStorage.getItem(key)) localStorage.setItem(key, JSON.stringify(value)); }, { key: STORAGE_KEY, value: { ...createProfile(), onboarded: true, ...changes } });
}
async function ready(page: Page) {
  await page.evaluate(() => navigator.serviceWorker.ready.then(() => undefined));
  await expect.poll(() => page.evaluate(() => !!navigator.serviceWorker.controller).catch(() => false)).toBe(true);
}

test('account settings and data confirmations remain usable after a production offline reload', async ({ page, context }) => {
  await page.setViewportSize({ width: 320, height: 568 });
  await prepare(page, { curriculum: 'shaharil', translation: true, dates: 60 });
  await page.goto('/#/profile');
  await ready(page);
  await expect(page.getByTestId('offline-status')).toContainText('جَاهِزَةٌ');
  await page.locator('#theme').selectOption('dark');
  await context.setOffline(true);
  await page.reload();
  await expect(page.locator('.profile-screen')).toBeVisible();
  await expect(page.locator('#theme')).toHaveValue('dark');
  await expect(page.getByTestId('offline-status')).toContainText('جَاهِزَةٌ');
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth
    && document.documentElement.scrollHeight <= innerHeight + 1)).toBe(true);
  await page.locator('.reset-button').click();
  expect(await page.locator('dialog[open] .account-dialog-actions button').evaluateAll(buttons => buttons.length === 2
    && buttons.every(button => button.getBoundingClientRect().top >= 0 && button.getBoundingClientRect().bottom <= innerHeight))).toBe(true);
  await page.getByRole('button', { name: 'اِحْتَفِظْ بِتَقَدُّمِي', exact: true }).click();
  expect(await page.evaluate(key => JSON.parse(localStorage.getItem(key)!).dates, STORAGE_KEY)).toBe(60);
});

test('production precaches lessons, fonts and mascot assets and restores progress while completely offline', async ({ page, context }) => {
  const external: string[] = [], errors: string[] = [];
  page.on('request', req => { if (new URL(req.url()).origin !== 'http://127.0.0.1:4173') external.push(req.url()); });
  page.on('pageerror', e => errors.push(e.message));
  await prepare(page, { curriculum: 'shaharil', completedActivities: ['u1:vocab-1'] });
  await page.goto('/');
  await ready(page);
  const manifest = await page.evaluate(async () => (await fetch(document.querySelector<HTMLLinkElement>('link[rel=manifest]')!.href)).json());
  expect(manifest.icons).toEqual(expect.arrayContaining([expect.objectContaining({ sizes: '192x192', type: 'image/png' }), expect.objectContaining({ sizes: '512x512', purpose: 'maskable' })]));
  await context.setOffline(true);
  await page.reload();
  await expect(page.locator('.journey-screen')).toBeVisible();
  await expect(page.locator('.availability-banner')).toContainText('بِدُونِ اتِّصَالٍ');
  await page.getByRole('link', { name: 'خَرِيطَةُ الرِّحْلَةِ', exact: true }).click();
  await expect(page).toHaveURL(/#\/map$/);
  await expect(page.locator('.globe-canvas[data-land="ready"]')).toBeVisible();
  await page.getByRole('link', { name: 'Kembali ke perjalanan' }).click();
  await page.goto('/#/wardrobe');
  await page.getByRole('radio', { name: 'وَرْدِيٌّ', exact: true }).locator('..').click();
  await page.getByRole('button', { name: 'احْفَظْ رَفِيقَكَ', exact: true }).click();
  await page.goto('/#/unit/1/lesson/vocab-1');
  const firstUnit = SHAHARIL_UNITS[0];
  const bank = questions(firstUnit, activities(firstUnit)[0], 'id');
  for (let i = 0; i < 10; i++) await page.getByRole('button', { name: 'مُتَابَعَة', exact: true }).click();
  const q = bank[10];
  await page.locator(`input[value="${q.answer}"]`).locator('..').click();
  await page.getByTestId('check-answer').click();
  await expect(page.locator('.feedback-panel.correct')).toBeVisible();
  await page.reload();
  await expect(page.locator('.feedback-panel.correct')).toBeVisible();
  const saved = await page.evaluate(key => JSON.parse(localStorage.getItem(key)!), STORAGE_KEY);
  expect(saved.session.cursor).toBe(10); expect(saved.xp).toBe(5); expect(saved.mascot.color).toBe('pink');
  await page.evaluate(() => document.fonts.ready);
  expect(await page.evaluate(() => [...document.fonts].some(f => f.family.includes('Noto Naskh Arabic') && f.status === 'loaded'))).toBe(true);
  await page.goto('/#/unit/1/lesson/pattern');
  await expect(page.locator('.word-bank')).toBeVisible();
  await page.reload();
  await expect(page.locator('.word-bank')).toBeVisible();
  expect(await page.evaluate(key => JSON.parse(localStorage.getItem(key)!).savedSessions['u1:vocab-1'].cursor, STORAGE_KEY)).toBe(10);
  await page.goto('/');
  await page.locator('.other-lessons > summary').click();
  await page.locator('.other-lessons a[href="#/unit/1/lesson/vocab-1"]').click();
  await expect(page.locator('.feedback-panel.correct')).toBeVisible();
  await expect(page.locator('.question-body')).toHaveAttribute('data-question-id', q.id);
  expect(await page.evaluate(key => JSON.parse(localStorage.getItem(key)!).xp, STORAGE_KEY)).toBe(5);
  await page.goto('/#/profile');
  await expect(page.getByTestId('offline-status')).toContainText('جَاهِزَةٌ');
  expect((await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa']).analyze()).violations).toEqual([]);
  expect(external).toEqual([]); expect(errors).toEqual([]);
});

// Kebijakan pembaruan (user 30 Nov): SW baru yang menunggu dalam jendela startup (15 dtk pertama) diterapkan OTOMATIS sekali per sesi tab;
// sesudahnya hanya lewat banner (persetujuan). Server uji menyajikan dist/app; «versi» dibedakan lewat komentar + penjawab «REV» yang ditambahkan ke sw.js.
async function updateServer() {
  const state = { revision: 1 };
  const root = resolve('dist/app');
  const types: Record<string, string> = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.webmanifest': 'application/manifest+json', '.svg': 'image/svg+xml', '.png': 'image/png', '.woff': 'font/woff', '.woff2': 'font/woff2' };
  const server = createServer(async (req, res) => {
    try {
      const pathname = decodeURIComponent(new URL(req.url!, 'http://localhost').pathname);
      const path = resolve(root, `.${pathname === '/' ? '/index.html' : pathname}`);
      if (!path.startsWith(root + sep)) { res.writeHead(403).end(); return; }
      let body: Buffer | string = await readFile(path);
      if (pathname === '/sw.js') body = body.toString() + `\n// revision ${state.revision}\nself.addEventListener('message', e => { if (e.data && e.data.type === 'REV' && e.ports[0]) e.ports[0].postMessage(${state.revision}); });\n`;
      res.writeHead(200, { 'content-type': types[extname(path)] ?? 'application/octet-stream', 'cache-control': 'no-store' }).end(body);
    } catch { res.writeHead(404).end(); }
  });
  await new Promise<void>(done => server.listen(0, '127.0.0.1', done));
  const address = server.address();
  if (!address || typeof address === 'string') throw new Error('No test server address');
  return { state, origin: `http://127.0.0.1:${address.port}`, close: async () => { server.closeAllConnections(); await new Promise<void>(done => server.close(() => done())); } };
}
const controllerRevision = async (page: Page): Promise<number | null> => { try { return await page.evaluate(() => new Promise<number | null>(done => {
  const c = navigator.serviceWorker.controller; if (!c) { done(null); return; }
  const channel = new MessageChannel(); channel.port1.onmessage = e => done(e.data); c.postMessage({ type: 'REV' }, [channel.port2]); setTimeout(() => done(null), 3000);
})); } catch { return null; } };   // null bila konteks dihancurkan oleh muat ulang otomatis
const waitingWorker = async (page: Page) => { try { return await page.evaluate(async () => !!(await navigator.serviceWorker.getRegistration())?.waiting); } catch { return false; } };
const loads = (page: Page) => { const n = { count: 0 }; page.on('load', () => { n.count++; }); return n; };

test('A→B at startup: the waiting update is applied automatically ONCE (inside a lesson), new version appears without a click and the lesson position is kept', async ({ page }) => {
  const server = await updateServer();
  try {
    await prepare(page);
    await page.goto(server.origin); await ready(page);
    await page.goto(server.origin + '/#/unit/1/lesson/vocab-1');
    await page.getByRole('button', { name: 'مُتَابَعَة', exact: true }).click();
    await expect(page.locator('.question-body')).toHaveAttribute('data-question-id', 'u1-vocab-1-study-1');
    expect(await controllerRevision(page)).toBe(1);
    server.state.revision = 2;   // «deploy» versi baru; pengguna memuat ulang
    const n = loads(page);
    await page.reload();
    await expect.poll(() => controllerRevision(page), { timeout: 20000 }).toBe(2);   // versi baru aktif tanpa klik
    await expect(page.locator('.question-body')).toHaveAttribute('data-question-id', 'u1-vocab-1-study-1');   // posisi pelajaran terjaga
    expect(await page.evaluate(key => JSON.parse(localStorage.getItem(key)!).session.cursor, STORAGE_KEY)).toBe(1);
    await expect(page.locator('.update-banner')).toHaveCount(0);
    expect(n.count, 'muat ulang pengguna + tepat satu muat ulang otomatis').toBe(2);
    // tanpa loop: pembaruan ke-3 pada sesi yang sama TIDAK diterapkan otomatis
    server.state.revision = 3;
    await page.evaluate(async () => { await (await navigator.serviceWorker.getRegistration())!.update(); });
    await expect.poll(() => waitingWorker(page)).toBe(true);
    await page.waitForTimeout(4000);
    expect(n.count, 'tidak ada muat ulang otomatis kedua').toBe(2);
    expect(await controllerRevision(page)).toBe(2);
  } finally { await server.close(); }
});

test('after the startup window an update waits for consent: no reload in a lesson, banner outside lessons, then reloads keeping the checkpoint', async ({ page }) => {
  const server = await updateServer();
  try {
    await prepare(page);
    await page.goto(server.origin); await ready(page);
    await page.goto(server.origin + '/#/unit/1/lesson/vocab-1');
    await page.getByRole('button', { name: 'مُتَابَعَة', exact: true }).click();
    await page.waitForFunction(() => performance.now() > 16000, null, { timeout: 30000 });   // lewati jendela startup
    const timeOrigin = await page.evaluate(() => performance.timeOrigin);
    server.state.revision = 2;
    await page.evaluate(async () => { await (await navigator.serviceWorker.getRegistration())!.update(); });
    await expect.poll(() => waitingWorker(page)).toBe(true);
    await page.waitForTimeout(1500);
    await expect(page.locator('.question-body')).toHaveAttribute('data-question-id', 'u1-vocab-1-study-1');
    expect(await page.evaluate(() => performance.timeOrigin), 'tidak dimuat ulang otomatis').toBe(timeOrigin);
    await expect(page.locator('.update-banner')).toHaveCount(0);   // di pelajaran banner disembunyikan
    await page.goto(server.origin + '/#/profile');
    await expect(page.locator('.update-banner')).toBeVisible();
    await Promise.all([page.waitForEvent('load'), page.locator('.update-banner button').click()]);
    expect(await page.evaluate(() => performance.timeOrigin)).toBeGreaterThan(timeOrigin);
    await expect(page.locator('.profile-screen')).toBeVisible();
    expect(await controllerRevision(page)).toBe(2);
    expect(await page.evaluate(key => JSON.parse(localStorage.getItem(key)!).session.cursor, STORAGE_KEY)).toBe(1);
  } finally { await server.close(); }
});

test('the automatic update is held back while an answer is locked (feedback visible) and the answer state is kept', async ({ page }) => {
  const server = await updateServer();
  try {
    await prepare(page, { curriculum: 'shaharil' });
    await page.goto(server.origin); await ready(page);
    await page.goto(server.origin + '/#/unit/1/lesson/vocab-1');
    const firstUnit = SHAHARIL_UNITS[0], bank = questions(firstUnit, activities(firstUnit)[0], 'id');
    for (let i = 0; i < 10; i++) await page.getByRole('button', { name: 'مُتَابَعَة', exact: true }).click();
    await page.locator(`input[value="${bank[10].answer}"]`).locator('..').click();
    await page.getByTestId('check-answer').click();
    await expect(page.locator('.feedback-panel.correct')).toBeVisible();
    server.state.revision = 2;
    await page.reload();   // dokumen baru: jendela startup dimulai lagi; umpan balik jawaban dipulihkan dari pos pemeriksaan (jawaban terkunci)
    await expect(page.locator('.feedback-panel.correct')).toBeVisible();
    const timeOrigin = await page.evaluate(() => performance.timeOrigin);
    await expect.poll(() => waitingWorker(page), { timeout: 15000 }).toBe(true);
    await page.waitForTimeout(3000);
    expect(await page.evaluate(() => performance.timeOrigin), 'tidak dimuat ulang saat jawaban terkunci').toBe(timeOrigin);
    expect(await controllerRevision(page)).toBe(1);
    await expect(page.locator('.feedback-panel.correct')).toBeVisible();
  } finally { await server.close(); }
});

test('audio: clips of w01 are precached and served offline with Range (206); w02 and w03 are not precached', async ({ page, context }) => {
  await prepare(page, { curriculum: 'shaharil' });
  await page.goto('/'); await ready(page);
  const sw = await page.evaluate(async () => (await fetch('sw.js', { cache: 'no-store' })).text());
  const entries = (dir: string) => [...sw.matchAll(new RegExp('audio/' + dir + '/[A-Za-z0-9._-]+\.mp3', 'g'))].map(m => m[0]);
  expect(entries('w01').length, 'klip w01 di precache').toBeGreaterThan(30);
  expect(entries('w02'), 'w02 tidak di precache').toEqual([]); expect(entries('w03'), 'w03 tidak punya klip').toEqual([]);
  const clip = entries('w01')[0];
  await context.setOffline(true);
  const result = await page.evaluate(async url => {
    const full = await fetch(url), part = await fetch(url, { headers: { Range: 'bytes=0-99' } });
    return { full: full.status, fullBytes: (await full.arrayBuffer()).byteLength, part: part.status, range: part.headers.get('content-range'), partBytes: (await part.arrayBuffer()).byteLength };
  }, clip);
  expect(result.full).toBe(200); expect(result.part, 'Safari/iOS menuntut 206').toBe(206);
  expect(result.range).toBe(`bytes 0-99/${result.fullBytes}`); expect(result.partBytes).toBe(100);
});

test('audio: a w02 clip is cached on first use (runtime, CacheFirst) and then served offline with Range', async ({ page, context }) => {
  const names = readdirSync(resolve('dist/app/audio/w02')); expect(names.length).toBeGreaterThan(0);
  await prepare(page, { curriculum: 'shaharil' });
  await page.goto('/'); await ready(page);
  const url = `audio/w02/${names[0]}`;
  const first = await page.evaluate(async u => (await fetch(u)).status, url);
  expect(first).toBe(200);
  await expect.poll(() => page.evaluate(async u => !!(await (await caches.open('midad-audio-w02')).match(u)), url)).toBe(true);
  await context.setOffline(true);
  const offline = await page.evaluate(async u => { const r = await fetch(u, { headers: { Range: 'bytes=0-49' } }); return { status: r.status, bytes: (await r.arrayBuffer()).byteLength }; }, url);
  expect(offline).toEqual({ status: 206, bytes: 50 });
});

test('the top bar keeps translation, stats and logo on one row in the 375 px wardrobe (production fonts)', async ({ page }) => {
  await prepare(page, { curriculum: 'shaharil', dates: 120, xp: 310 });
  await page.setViewportSize({ width: 375, height: 740 });
  await page.goto('/#/wardrobe');
  await expect(page.locator('.wardrobe-stage')).toBeVisible();
  await page.evaluate(() => document.fonts.ready);
  const stats = (await page.locator('.stats-row').boundingBox())!, toggle = (await page.locator('.translation-toggle').boundingBox())!;
  expect(toggle.y).toBeLessThan(stats.y + stats.height);
});

test('blocked service worker registration leaves online learning and saved progress usable', async ({ page }) => {
  await prepare(page);
  await page.addInitScript(() => { navigator.serviceWorker.register = () => Promise.reject(new Error('Blocked for test')); });
  await page.goto('/#/profile');
  await expect(page.getByText(/لَمْ يَتَمَكَّنِ الْمُتَصَفِّحُ/)).toBeVisible();
  await page.goto('/#/unit/1/lesson/vocab-1');
  await page.getByRole('button', { name: 'مُتَابَعَة', exact: true }).click();
  await page.reload();
  await expect(page.locator('.question-body')).toHaveAttribute('data-question-id', 'u1-vocab-1-study-1');
});

test('the completed journey summary remains readable after an offline reload without awarding rewards again', async ({ page, context }) => {
  await prepare(page, { translation: true, dates: 150, xp: 90, rewardedUnits: [1, 2, 3], ownedSkins: ['none', 'sailor'], bestScores: { '1': 100, '2': 90, '3': 80 }, mastery: Object.fromEntries(UNITS.flatMap(unit => unit.words.map(word => [word.idKey, 3]))) });
  await page.goto('/');
  await ready(page);
  await context.setOffline(true);
  await page.locator('.demo-complete-card').click();
  await page.reload();
  await expect(page.locator('.summary-screen')).toBeVisible();
  await expect(page.locator('.summary-stats dd')).toHaveText(['3/3', '100/100', '0']);
  await expect(page.locator('.summary-units > li')).toHaveCount(3);
  await expect(page.locator('.summary-gift')).toBeVisible();
  const saved = await page.evaluate(key => JSON.parse(localStorage.getItem(key)!), STORAGE_KEY);
  expect(saved.dates).toBe(150); expect(saved.xp).toBe(90);
});

test('vocabulary illustrations and emoji badges are precached: study cards stay complete while offline', async ({ page, context }) => {
  const external: string[] = [], errors: string[] = [];
  page.on('request', req => { if (new URL(req.url()).origin !== 'http://127.0.0.1:4173') external.push(req.url()); });
  page.on('pageerror', e => errors.push(e.message));
  const unit = SHAHARIL_UNITS[0];
  const cards = questions(unit, activities(unit)[0], 'id').filter(q => q.kind === 'study');
  const withEmoji = cards.findIndex(q => sceneFor(q.word?.audioKey)?.emoji);
  expect(withEmoji).toBeGreaterThan(0);
  await prepare(page, { curriculum: 'shaharil' });
  await page.goto('/');
  await ready(page);
  await context.setOffline(true);
  await page.goto('/#/unit/1/lesson/vocab-1');
  await page.reload();
  for (let i = 0; i <= withEmoji; i++) {
    const def = sceneFor(cards[i].word?.audioKey);
    if (def) {
      const bg = page.locator('.study-card .ws-bg');
      await expect(bg).toHaveAttribute('src', /\.webp$/);
      await expect.poll(() => bg.evaluate((img: HTMLImageElement) => img.complete && img.naturalWidth > 0)).toBe(true);
    }
    if (i < withEmoji) await page.getByRole('button', { name: 'مُتَابَعَة', exact: true }).click();
  }
  await expect.poll(() => page.locator('.study-card .ws-emoji img').evaluate((img: HTMLImageElement) => img.complete && img.naturalWidth > 0)).toBe(true);
  await expect(page.locator('.study-card .word-picture')).toHaveCount(0);
  expect(external).toEqual([]); expect(errors).toEqual([]);
});

test('kurma and lantern icons are precached: the top bar stays complete while offline', async ({ page, context }) => {
  const external: string[] = [];
  page.on('request', req => { if (new URL(req.url()).origin !== 'http://127.0.0.1:4173') external.push(req.url()); });
  await prepare(page, { curriculum: 'shaharil' });
  await page.goto('/');
  await ready(page);
  await context.setOffline(true);
  await page.reload();
  for (const selector of ['.stat-dates img.icon-img', '.stat-streak img.icon-img']) {
    await expect(page.locator(selector)).toHaveAttribute('src', /\.webp$/);
    await expect.poll(() => page.locator(selector).evaluate((img: HTMLImageElement) => img.complete && img.naturalWidth > 0)).toBe(true);
  }
  expect(external).toEqual([]);
});

test('audio tahdid: 4 klip placement (t01, t02, t06, t09) diprecache dan tersedia offline', async ({ page, context }) => {
  await prepare(page, { curriculum: 'shaharil' });
  await page.goto('/'); await ready(page);
  const sw = await page.evaluate(async () => (await fetch('sw.js', { cache: 'no-store' })).text());
  const clips = [...new Set([...sw.matchAll(/audio\/placement\/[A-Za-z0-9._-]+\.mp3/g)].map(m => m[0]))];
  expect(clips.map(c => c.split('/')[2].split('-')[0]).sort()).toEqual(['t01', 't02', 't06', 't09']);
  await context.setOffline(true);
  for (const clip of clips) expect(await page.evaluate(async url => (await fetch(url)).status, clip), clip).toBe(200);
});
