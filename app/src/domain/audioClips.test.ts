import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { activities, questions, SHAHARIL_UNITS } from './content';

// Klip audio di repo: HANYA MP3 hasil normalisasi berstatus «lulus» (w01 = Wahdah 1, w02 = klip yang sudah lulus); w03 tanpa klip (suara perangkat di lomba).
const ROOT = 'app/src/assets/audio';
const files = readdirSync(ROOT).flatMap(dir => statSync(join(ROOT, dir)).isDirectory() ? readdirSync(join(ROOT, dir)).map(f => `${dir}/${f}`) : [`(berkas di akar)/${dir}`]);

// Klip w02 lain (rekaman teman) ditambahkan terpisah oleh pemilik repo; tes ukuran dan yatim hanya untuk klip dari cabang ini.
const mine = files.filter(f => f.startsWith('w01/') || f === 'w02/h07.mp3' || f === 'w02/v19.mp3');

describe('klip audio di repo', () => {
  it('hanya folder w01, w02 (dan sfx), hanya berkas .mp3 (tanpa WAV/Opus, tanpa w03, tanpa laporan)', () => {
    expect(files.length).toBeGreaterThan(0);
    for (const f of files) expect(f, f).toMatch(/^(w0[12]|sfx|placement)\/[a-z0-9-]+\.mp3$/);   // sfx = efek bunyi milik pemilik repo; placement = klip soal dengar tes tahdid
    expect(files.filter(f => f.startsWith('w03/'))).toEqual([]);
  });
  it('jumlah dan ukuran: 48 klip w01 (42 kosakata/hiwar + 6 kalimat bacaan r01-r06) + 2 klip w02 (h07, v19), total < 1,2 MB', () => {
    expect(mine.filter(f => f.startsWith('w01/')).length).toBe(48); expect(mine.filter(f => f.startsWith('w02/')).length).toBe(2);
    const bytes = mine.reduce((sum, f) => sum + statSync(join(ROOT, f)).size, 0);
    expect(bytes).toBeLessThan(1.2 * 1024 * 1024);
  });
  it('setiap klip cocok dengan audioKey materi (tidak ada klip yatim)', () => {
    const keys = new Set<string>();
    for (const unit of SHAHARIL_UNITS) {
      for (const w of unit.words) if (w.audioKey) keys.add(w.audioKey);
      for (const k of unit.readingClips ?? []) keys.add(k);
      for (const d of unit.dialogue) if (d.audioKey) keys.add(d.audioKey);
      for (const a of activities(unit)) for (const q of questions(unit, a, 'id')) { if (q.audioKey) keys.add(q.audioKey); if (q.word?.audioKey) keys.add(q.word.audioKey); }
    }
    const orphans = mine.map(f => f.replace(/\.mp3$/, '')).filter(k => !keys.has(k));
    expect(orphans).toEqual([]);
  });
  it('berkas benar-benar MP3 (tanda ID3 atau frame sinkron)', () => {
    for (const f of files) { const b = readFileSync(join(ROOT, f)).subarray(0, 3); expect(b[0] === 0x49 && b[1] === 0x44 && b[2] === 0x33 || b[0] === 0xff, f).toBe(true); }
  });
});

describe('label dan pesan cadangan audio', () => {
  const labels = JSON.parse(readFileSync('app/src/domain/audioLabels.json', 'utf8')) as Record<'label' | 'fallback', { ar: string; id: string; en: string }>;
  it('teks Arab dari tim konten, berharakat, dengan terjemahan; tanpa klaim lisensi atau hak', () => {
    expect(labels.label.ar).toBe('صَوْتٌ مُوَلَّدٌ بِالذَّكَاءِ الِاصْطِنَاعِيِّ');
    expect(labels.fallback.ar).toBe('الصَّوْتُ غَيْرُ مُتَاحٍ عَلَى هَذَا الْجِهَازِ، وَمَا زِلْتَ تَسْتَطِيعُ أَنْ تَقْرَأَ وَتُجِيبَ.');
    for (const k of ['label', 'fallback'] as const) { expect(labels[k].id).toMatch(/\S/); expect(labels[k].en).toMatch(/\S/); }
    expect(JSON.stringify(labels)).not.toMatch(/lisensi|license|hak cipta|copyright|bebas royalti/i);
  });
});
