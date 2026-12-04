export function normalizeArabic(text: string): string {
  return text.normalize('NFKC').replace(/[\u064b-\u065f\u0670\u06d6-\u06ed\u0640]/gu, '').replace(/[أإآٱ]/gu, 'ا').replace(/ى/gu, 'ي').replace(/ة/gu, 'ه').replace(/[^\p{L}\p{N}\s]/gu, '').replace(/\s+/gu, ' ').trim();
}

export function pickArabicVoice<T extends { lang: string; localService: boolean }>(voices: T[], online: boolean): T | undefined {
  const arabic = voices.filter(voice => voice.lang.toLowerCase().startsWith('ar'));
  return arabic.find(voice => voice.localService) ?? (online ? arabic[0] : undefined);
}
function distance(a: string, b: string): number {
  let row = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) { const next = [i]; for (let j = 1; j <= b.length; j++) next[j] = Math.min(next[j - 1] + 1, row[j] + 1, row[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)); row = next; }
  return row[b.length];
}

/*
 * Pencocokan ucapan, setara mobile/lib/domain/speech.dart (aturan harus sama):
 * 1. Teks dinormalkan: tanpa harakat dan tanda baca, alif/ya/ta marbutah diseragamkan.
 * 2. Kata bilangan dan angka menjadi token angka yang sama («عِشْرُونَ» dan «20» → 20, «اثْنَا عَشَرَ» dan «12» → 2 10).
 * 3. Kata disejajarkan berurutan (LCS dengan kecocokan longgar), jadi satu kata tambahan atau hilang tidak merusak kata lain.
 * 4. Kata ≥ 5 huruf boleh beda maks(1, ⌊panjang × 0,25⌋) huruf; kata 1–4 huruf dan angka harus sama persis
 *    (kata pendek beda satu huruf sering berarti kata lain: أحمد/محمد, من/في). Ini lebih ketat dari versi Flutter.
 * 5. Lulus bila ≥ 80% kata target cocok, transkrip tidak jauh lebih panjang, dan kata penyangkal tidak hilang.
 * 6. Beberapa kemungkinan transkrip dari pengenal suara diperiksa semua; satu yang lulus sudah cukup.
 */
const NUMBER_WORDS: Record<string, number> = {
  'صفر': 0, 'واحد': 1, 'واحده': 1, 'احد': 1, 'احدي': 1,
  'اثنان': 2, 'اثنين': 2, 'اثنتان': 2, 'اثنتين': 2, 'اثنا': 2, 'اثنتا': 2,
  'ثلاث': 3, 'ثلاثه': 3, 'اربع': 4, 'اربعه': 4, 'خمس': 5, 'خمسه': 5, 'ست': 6, 'سته': 6,
  'سبع': 7, 'سبعه': 7, 'ثمان': 8, 'ثماني': 8, 'ثمانيه': 8, 'تسع': 9, 'تسعه': 9, 'عشر': 10, 'عشره': 10,
  'عشرون': 20, 'عشرين': 20, 'ثلاثون': 30, 'ثلاثين': 30, 'اربعون': 40, 'اربعين': 40, 'خمسون': 50, 'خمسين': 50,
  'ستون': 60, 'ستين': 60, 'سبعون': 70, 'سبعين': 70, 'ثمانون': 80, 'ثمانين': 80, 'تسعون': 90, 'تسعين': 90,
  'مائه': 100, 'مئه': 100,
};
/** Angka → token dengan urutan ucapan Arab: 0–10 apa adanya, 11–19 «satuan 10», puluhan tak bulat «satuan puluhan». */
function numberTokens(n: number): string[] {
  if (n <= 10 || n >= 100) return [`${n}`];
  if (n < 20) return [`${n - 10}`, '10'];
  const units = n % 10, tens = n - units;
  return units === 0 ? [`${tens}`] : [`${units}`, `${tens}`];
}
const isNumeric = (s: string) => /^\d+$/u.test(s);
/** Token pembanding: kata dinormalkan, kata bilangan dan angka menjadi token angka. */
export function speechTokens(text: string): string[] {
  const plain = normalizeArabic(text).replace(/[٠-٩]/gu, d => `${d.charCodeAt(0) - 0x660}`);
  const out: string[] = [];
  for (const word of plain.split(' ')) {
    if (!word) continue;
    if (isNumeric(word)) { out.push(...numberTokens(Number(word))); continue; }
    const number = NUMBER_WORDS[word] ?? (word.startsWith('و') ? NUMBER_WORDS[word.slice(1)] : undefined);
    out.push(number !== undefined ? `${number}` : word);
  }
  return out;
}
function similar(expected: string, actual: string): boolean {
  if (expected === actual) return true;
  if (isNumeric(expected) || isNumeric(actual) || expected.length < 5) return false;
  return distance(expected, actual) <= Math.max(1, Math.floor(expected.length * .25));
}
const NEGATIONS = ['لا', 'لم', 'ليس', 'ما'];
export type SpeechMatch = { passed: boolean; ratio: number; missed: string[] };
function matchOne(expected: string[], transcript: string): SpeechMatch {
  const actual = speechTokens(transcript), n = expected.length, m = actual.length;
  if (!n) return { passed: false, ratio: 0, missed: [] };
  const lcs = Array.from({ length: n + 1 }, () => new Array<number>(m + 1).fill(0));
  for (let i = n - 1; i >= 0; i--) for (let j = m - 1; j >= 0; j--)
    lcs[i][j] = similar(expected[i], actual[j]) ? lcs[i + 1][j + 1] + 1 : Math.max(lcs[i + 1][j], lcs[i][j + 1]);
  const missed: string[] = [];
  let i = 0, j = 0;
  while (i < n) {
    if (j < m && similar(expected[i], actual[j]) && lcs[i][j] === lcs[i + 1][j + 1] + 1) { i++; j++; }
    else if (j < m && lcs[i][j + 1] >= lcs[i + 1][j]) j++;
    else { missed.push(expected[i]); i++; }
  }
  const ratio = lcs[0][0] / n;
  const tooLong = m > n + Math.max(2, Math.ceil(n / 2));
  const criticalMissing = expected.some(w => NEGATIONS.includes(w) && !actual.includes(w));
  return { passed: ratio >= .8 && !tooLong && !criticalMissing, ratio, missed };
}
/** Mencocokkan target dengan satu atau beberapa kemungkinan transkrip (urut dari yang paling yakin). */
export function matchSpeech(target: string, transcripts: string | string[]): SpeechMatch {
  const expected = speechTokens(target);
  let best: SpeechMatch | undefined;
  for (const t of typeof transcripts === 'string' ? [transcripts] : transcripts) {
    const r = matchOne(expected, t);
    if (r.passed) return r;
    if (!best || r.ratio > best.ratio) best = r;
  }
  return best ?? { passed: false, ratio: 0, missed: expected };
}
