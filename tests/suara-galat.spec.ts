import { expect, test } from '@playwright/test';
import type { Page } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { readFileSync } from 'node:fs';

const speechMessages = JSON.parse(readFileSync('app/src/domain/speechErrors.json', 'utf8')) as Record<'not_allowed' | 'no_speech' | 'network' | 'audio_capture' | 'unsupported' | 'generic' | 'note' | 'skip_prominent', { ar: string; id: string; en: string }>;

// Latihan ucapan hiwar: pesan galat per kode, catatan jujur, tombol lewati selalu ada dan menonjol setelah 2 galat, kode di console.
const MIC = 'ابْدَأِ التَّسْجِيلَ';
async function open(page: Page, opts: { w?: number; h?: number; scheme?: 'light' | 'dark'; api?: boolean; translation?: boolean } = {}) {
  const { w = 390, h = 780, scheme = 'light', api = true, translation = false } = opts;
  await page.emulateMedia({ colorScheme: scheme });
  await page.addInitScript(({ api }) => {
    if (!api) { for (const n of ['SpeechRecognition', 'webkitSpeechRecognition']) Object.defineProperty(window, n, { value: undefined, configurable: true }); return; }   // seperti Firefox: API tidak ada
    // SpeechRecognition palsu: window.__next = 'kode galat' | 'hasil:<teks>' | 'diam'
    class Fake { onresult?: (e: unknown) => void; onerror?: (e: { error: string }) => void; onend?: () => void; lang = ''; start() { const n = (window as unknown as { __next?: string }).__next ?? 'no-speech'; setTimeout(() => { if (n.startsWith('hasil:')) this.onresult?.({ results: [[{ transcript: n.slice(6) }]] }); else if (n !== 'diam') this.onerror?.({ error: n }); this.onend?.(); }, 20); } stop() { this.onend?.(); } abort() { this.onerror?.({ error: 'aborted' }); this.onend?.(); } }
    Object.defineProperty(window, 'SpeechRecognition', { value: Fake, configurable: true });
  }, { api });
  await page.setViewportSize({ width: w, height: h });
  await page.goto('/?demo=seed&reset=1');
  await expect(page.locator('.question-body')).toBeVisible();
  if (translation) await page.evaluate(() => { const k = 'midad.demo.seed.v1', v = JSON.parse(sessionStorage.getItem(k)!); v.translation = true; sessionStorage.setItem(k, JSON.stringify(v)); });
  if (translation) await page.reload();
}
const next = (page: Page, v: string) => page.evaluate(x => { (window as unknown as { __next: string }).__next = x; }, v);
const mic = (page: Page) => page.getByRole('button', { name: MIC, exact: true });
const lum = (rgb: number[]) => { const [r, g, b] = rgb.map(v => { const s = v / 255; return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4; }); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
const ratio = (a: number[], b: number[]) => { const [hi, lo] = [lum(a), lum(b)].sort((p, q) => q - p); return (hi + 0.05) / (lo + 0.05); };
const rgb = (s: string) => (s.match(/[\d.]+/g) ?? []).slice(0, 3).map(Number);
const bgOf = (page: Page, sel: string) => page.locator(sel).first().evaluate(el => { let n: Element | null = el; while (n) { const c = getComputedStyle(n).backgroundColor; if (c && c !== 'rgba(0, 0, 0, 0)' && c !== 'transparent') return c; n = n.parentElement; } return 'rgb(255,255,255)'; });

const CASES = [['no-speech', 'no_speech'], ['network', 'network'], ['audio-capture', 'audio_capture'], ['not-allowed', 'not_allowed'], ['service-not-allowed', 'unsupported'], ['language-not-supported', 'unsupported'], ['bad-grammar', 'generic']] as const;
for (const [code, key] of CASES) test(`galat «${code}» → pesan «${key}» (teks Arab dari tim konten), dicatat di console, tombol lewati tetap ada`, async ({ page }) => {
  const logs: string[] = []; page.on('console', m => { if (m.type() === 'warning') logs.push(m.text()); });
  await open(page); await next(page, code); await mic(page).click();
  const msg = page.locator('.speech-message');
  await expect(msg).toHaveAttribute('data-error', key);
  await expect(msg).toContainText(speechMessages[key].ar);
  expect(logs.join('\n')).toContain(code);
  await expect(page.locator('.speech-skip')).toBeVisible();
});

test('«aborted» (dibatalkan) tidak ditampilkan sebagai galat', async ({ page }) => {
  await open(page); await next(page, 'diam'); await mic(page).click();
  await page.getByRole('button', { name: 'إِيقَافُ التَّسْجِيلِ' }).click().catch(() => {});
  await expect(page.locator('.speech-message[data-error]')).toHaveCount(0);
});

test('pesan hilang saat mencoba lagi; hasil kosong/salah memakai pesan «coba lagi» biasa, bukan galat', async ({ page }) => {
  await open(page); await next(page, 'no-speech'); await mic(page).click();
  await expect(page.locator('.speech-message[data-error=no_speech]')).toBeVisible();
  await next(page, 'diam'); await mic(page).click();
  await expect(page.locator('.speech-message[data-error]')).toHaveCount(0);
  await next(page, 'hasil:كلام غير صحيح'); await mic(page).click();
  await expect(page.locator('.speech-message')).toContainText('حَاوِلْ مَرَّةً أُخْرَى');
  await expect(page.locator('.speech-message[data-error]')).toHaveCount(0);
});

test('tombol lewati: biasa di awal, MENONJOL («تَابِعْ بِدُونِ الْمِيكْرُوفُونِ», primer) setelah 2 galat berturut-turut, kembali biasa setelah hasil', async ({ page }) => {
  await open(page); const skip = page.locator('.speech-skip');
  await expect(skip).toBeVisible(); await expect(skip).not.toHaveAttribute('data-prominent', 'true'); await expect(skip).toContainText('لَا أَسْتَطِيعُ التَّحَدُّثَ الْآنَ');
  await next(page, 'no-speech'); await mic(page).click();
  await expect(page.locator('.speech-message[data-error]')).toBeVisible(); await expect(skip).not.toHaveAttribute('data-prominent', 'true');
  await mic(page).click();
  await expect(skip).toHaveAttribute('data-prominent', 'true'); await expect(skip).toContainText(speechMessages.skip_prominent.ar);
  expect(await skip.evaluate(el => el.classList.contains('md-btn--secondary'))).toBe(false);
  await next(page, 'hasil:كلام'); await mic(page).click();
  await expect(skip).not.toHaveAttribute('data-prominent', 'true');
  await skip.click(); await expect(page.locator('.feedback-panel.skipped')).toBeVisible();
});

test('tanpa API pengenalan suara (mis. Firefox): tombol rekam tersembunyi, tombol lewati tetap ada, tanpa catatan pengenalan suara', async ({ page }) => {
  await open(page, { api: false });
  await expect(mic(page)).toHaveCount(0); await expect(page.locator('.speech-note')).toHaveCount(0);
  await expect(page.locator('.speech-skip')).toBeVisible();
});

test('catatan jujur tampil dan tidak menjanjikan penilaian pelafalan', async ({ page }) => {
  await open(page);
  await expect(page.locator('.speech-note')).toContainText(speechMessages.note.ar);
  const body = await page.locator('.speech-note').innerText(); expect(body).not.toMatch(/skor|nilai pelafalan sempurna|score/i);
});

for (const scheme of ['light', 'dark'] as const) for (const [w, h] of [[320, 568], [360, 740], [375, 667]] as const) test(`tata letak ${w}x${h} (${scheme}): catatan awal dan pesan galat (setelah 2 galat) tidak menggulirkan layar, tidak menutupi tombol, kontras >= 4.5:1, axe bersih`, async ({ page }) => {
  await open(page, { w, h, scheme, translation: w !== 375 }); await next(page, 'audio-capture');
  const box = (sel: string) => page.locator(sel).first().evaluate(el => { const r = el.getBoundingClientRect(); return { t: r.top, b: r.bottom, l: r.left, r: r.right }; });
  const sep = (a: { t: number; b: number }, b: { t: number; b: number }) => a.b <= b.t + 1 || b.b <= a.t + 1;
  const contrast = async (sel: string) => { const fg = rgb(await page.locator(sel).first().evaluate(el => getComputedStyle(el).color)), bg = rgb(await bgOf(page, sel)); expect(ratio(fg, bg), `kontras ${sel}`).toBeGreaterThanOrEqual(4.5); };
  const layout = async (label: string) => {
    await page.waitForTimeout(300);
    const m = await box('.microphone-button'), lab = await box(label), skip = await box('.speech-skip');
    expect(await page.evaluate(() => document.documentElement.scrollHeight <= innerHeight + 1), 'dokumen tidak menggulir').toBe(true);
    expect(skip.b, 'tombol lewati di dalam layar').toBeLessThanOrEqual(h + 1);
    const area = await box('.question-content');   // label berada di area gulir soal: harus terlihat penuh di dalamnya (digulirkan otomatis) dan tidak di bawah tombol lewati
    expect(lab.t, 'label terlihat (atas)').toBeGreaterThanOrEqual(area.t - 1); expect(lab.b, 'label terlihat (bawah)').toBeLessThanOrEqual(area.b + 1);
    expect(sep(lab, skip), 'label tidak menutupi tombol lewati').toBe(true); expect(m.b <= lab.t + 1 || lab.b <= m.t + 1 || lab.l >= m.r || lab.r <= m.l, 'label tidak menutupi mikrofon').toBe(true);
    expect(lab.l).toBeGreaterThanOrEqual(0); expect(lab.r).toBeLessThanOrEqual(w);
    await contrast(label);
    const px = (sel: string) => page.locator(sel).first().evaluate(el => parseFloat(getComputedStyle(el).fontSize));
    expect(await px(label), 'huruf Arab label >= 14-15 px').toBeGreaterThanOrEqual(label === '.speech-message' ? 15 : 14);
    if (await page.locator(label + ' .translation').count()) expect(await px(label + ' .translation'), 'terjemahan >= 13 px').toBeGreaterThanOrEqual(13);
    expect(await page.locator(label).first().evaluate(el => getComputedStyle(el).textWrap), 'tanpa kata yatim di baris terakhir').toMatch(/balance|pretty/);
    // baris tajuk tidak boleh terpotong setengah di tepi atas area soal: terlihat penuh atau tersembunyi penuh
    const title = await box('.question-title'), area2 = await box('.question-content');
    expect(title.t >= area2.t - 1 || title.b <= area2.t + 1, 'tajuk tidak terpotong setengah di tepi atas').toBe(true);
    expect((await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa']).analyze()).violations).toEqual([]);
  };
  if (h > 600) await layout('.speech-note');   // keadaan awal: catatan jujur
  else await expect(page.locator('.speech-note')).toBeHidden();   // layar sangat pendek: catatan disembunyikan (tidak muat tanpa menggulir)
  await mic(page).click(); await expect(page.locator('.speech-message[data-error]')).toBeVisible(); await expect(page.locator('.speech-note')).toHaveCount(0);   // pesan menggantikan catatan (tinggi tidak bertambah)
  await mic(page).click(); await expect(page.locator('.speech-skip')).toHaveAttribute('data-prominent', 'true');
  await layout('.speech-message');   // setelah 2 galat: pesan + tombol lewati menonjol
  // setelah 2 galat area soal tidak meluap di semua ukuran (di 320x568 kicker/tajuk disembunyikan secara visual saat pesan tampil)
  expect(await page.locator('.question-content').evaluate(el => el.scrollHeight <= el.clientHeight + 1), 'area soal tidak meluap').toBe(true);
});

for (const scheme of ['light', 'dark'] as const) test(`320x568 terjemahan nyala (${scheme}): setelah galat 1 dan galat 2 pesan Arab DAN terjemahan terlihat penuh, tanpa menggulir, tombol lewati >= 44 px dan terjangkau, kontras >= 4.5:1`, async ({ page }) => {
  await open(page, { w: 320, h: 568, scheme, translation: true }); await next(page, 'no-speech');
  const box = (sel: string) => page.locator(sel).first().evaluate(el => { const r = el.getBoundingClientRect(); return { t: r.top, b: r.bottom, h: r.height }; });
  for (const step of [1, 2]) {
    await mic(page).click(); await expect(page.locator('.speech-message[data-error=no_speech]')).toBeVisible(); await page.waitForTimeout(300);
    const area = await box('.question-content'), msg = await box('.speech-message'), tr = await box('.speech-message .translation'), skip = await box('.speech-skip');
    expect(await page.evaluate(() => document.documentElement.scrollHeight <= innerHeight + 1), `galat ${step}: dokumen tidak menggulir`).toBe(true);
    expect(await page.locator('.question-content').evaluate(el => el.scrollHeight <= el.clientHeight + 1), `galat ${step}: area soal tidak bergulir`).toBe(true);
    expect(msg.t, `galat ${step}: pesan Arab terlihat penuh (atas)`).toBeGreaterThanOrEqual(area.t - 1); expect(tr.b, `galat ${step}: terjemahan terlihat penuh (bawah)`).toBeLessThanOrEqual(area.b - 4);
    expect(tr.b <= skip.t + 1, `galat ${step}: terjemahan di atas tombol lewati`).toBe(true);
    expect(skip.h, `galat ${step}: tombol lewati >= 44 px`).toBeGreaterThanOrEqual(44); expect(skip.b).toBeLessThanOrEqual(568 + 1);
    if (step === 2) expect(skip.h, 'tombol menonjol <= 64 px di layar sangat pendek').toBeLessThanOrEqual(64);
    await expect(page.locator('.question-title')).toBeAttached();   // tajuk disembunyikan secara visual tetapi tetap ada untuk pembaca layar
    const fg = rgb(await page.locator('.speech-message .translation').evaluate(el => getComputedStyle(el).color)), bg = rgb(await bgOf(page, '.speech-message'));
    expect(ratio(fg, bg), `galat ${step}: kontras terjemahan`).toBeGreaterThanOrEqual(4.5);
  }
  expect((await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa']).analyze()).violations).toEqual([]);
});
