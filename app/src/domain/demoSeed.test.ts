import { describe, expect, it } from 'vitest';
import { applyDemoSeed, demoSeedParams, DEMO_SEED_DONE, seededProfile } from './demoSeed';
import { activities, SHAHARIL_UNITS } from './content';
import { createProfile, masteryPct, parseProfile } from './progress';
import { demoProfileKey } from './demo';

const STORAGE_KEY = demoProfileKey('seed');

const memory = (initial?: unknown) => {
  const data = new Map<string, string>(); if (initial !== undefined) data.set(STORAGE_KEY, JSON.stringify(initial));
  return { getItem: (k: string) => data.get(k) ?? null, setItem: (k: string, v: string) => { data.set(k, v); }, data };
};
const NOW = new Date(2026, 10, 29, 10, 0);

describe('?demo=seed', () => {
  it('hanya aktif dengan demo=seed; reset=1 terpisah', () => {
    expect(demoSeedParams('')).toEqual({ seed: false, reset: false, baris: 1, aktivitas: 'dialogue' });
    expect(demoSeedParams('?demo=1')).toEqual({ seed: false, reset: false, baris: 1, aktivitas: 'dialogue' });
    expect(demoSeedParams('?demo=seed')).toEqual({ seed: true, reset: false, baris: 1, aktivitas: 'dialogue' });
    expect(demoSeedParams('?demo=seed&reset=1&baris=9')).toEqual({ seed: true, reset: true, baris: 9, aktivitas: 'dialogue' });
    expect(demoSeedParams('?demo=seed&aktivitas=reading&soal=5')).toMatchObject({ baris: 5, aktivitas: 'reading' });
    expect(demoSeedParams('?demo=seed&aktivitas=vocab-1').aktivitas).toBe('dialogue');   // aktivitas pertama atau tidak dikenal: bawaan
    expect(demoSeedParams('?demo=seed&aktivitas=xyz').aktivitas).toBe('dialogue');
    expect(demoSeedParams('?demo=seed&baris=abc').baris).toBe(1); expect(demoSeedParams('?demo=seed&baris=0').baris).toBe(1);
  });
  it('profil contoh valid, selesai sambutan, dan hiwar Wahdah 1 terbuka (aktivitas sebelumnya selesai)', () => {
    const p = parseProfile(JSON.parse(JSON.stringify(seededProfile(NOW))));
    expect(p.onboarded).toBe(true); expect(p.curriculum).toBe('shaharil'); expect(p.language).toBe('id'); expect(p.translation).toBe(true);
    expect(p.completedActivities).toEqual(DEMO_SEED_DONE);
    const list = activities(SHAHARIL_UNITS[0]).map(a => a.id), before = list.slice(0, list.indexOf('dialogue')).map(id => `u1:${id}`);
    expect(before).toEqual(DEMO_SEED_DONE);   // tepat aktivitas sebelum hiwar
  });
  it('nilai konsisten dengan aturan: kurma 0, XP 90, kata dua sesi kosakata dikuasai (bukan 0%)', () => {
    const p = seededProfile(NOW); expect(p.dates).toBe(0); expect(p.xp).toBe(90);
    expect(masteryPct(p, SHAHARIL_UNITS[0])).toBeGreaterThan(0); expect(masteryPct(p, SHAHARIL_UNITS[0])).toBeLessThan(100);
    expect(p.session).toBeNull();
  });
  it('baris=9: sesi hiwar tersimpan di baris 9, baris 1-8 dijawab benar, profil lolos parse', () => {
    const p = seededProfile(NOW, 9); expect(p.session).toMatchObject({ unitId: 1, activityId: 'dialogue', cursor: 8 });
    expect(p.session!.answers).toHaveLength(8); expect(p.session!.answers.every(a => a.correct && !a.skipped)).toBe(true);
    const parsed = parseProfile(JSON.parse(JSON.stringify(p))); expect(parsed.session).toMatchObject({ activityId: 'dialogue', cursor: 8 });
    expect(seededProfile(NOW, 99).session!.cursor).toBe(11);   // dibatasi sampai baris terakhir
  });
  it('aktivitas=reading&soal=5: aktivitas sebelumnya selesai (XP 30 tiap aktivitas), sesi bacaan di soal 5, profil lolos parse', () => {
    const p = seededProfile(NOW, 5, 'reading'), list = activities(SHAHARIL_UNITS[0]).map(a => a.id);
    expect(p.completedActivities).toEqual(list.slice(0, list.indexOf('reading')).map(id => `u1:${id}`));
    expect(p.xp).toBe(30 * p.completedActivities.length);
    expect(p.session).toMatchObject({ activityId: 'reading', cursor: 4 }); expect(p.session!.answers).toHaveLength(4);
    expect(parseProfile(JSON.parse(JSON.stringify(p))).session).toMatchObject({ activityId: 'reading', cursor: 4 });
    expect(masteryPct(p, SHAHARIL_UNITS[0])).toBe(100);
  });
  it('tanpa parameter tidak menulis apa pun', () => {
    const s = memory(); expect(applyDemoSeed({ search: '', storage: s, now: NOW })).toBe(false); expect(s.data.size).toBe(0);
  });
  it('profil kosong atau sambutan belum selesai: diisi profil contoh', () => {
    const empty = memory(); expect(applyDemoSeed({ search: '?demo=seed', storage: empty, now: NOW })).toBe(true);
    expect(JSON.parse(empty.data.get(STORAGE_KEY)!).onboarded).toBe(true);
    const fresh = memory(createProfile(NOW)); expect(applyDemoSeed({ search: '?demo=seed', storage: fresh, now: NOW })).toBe(true);
  });
  it('profil contoh yang sudah berjalan dipertahankan tanpa reset=1', () => {
    const real = { ...createProfile(NOW), onboarded: true, xp: 777, dates: 5, completedActivities: ['u1:vocab-1'] };
    const s = memory(real); expect(applyDemoSeed({ search: '?demo=seed', storage: s, now: NOW })).toBe(false);
    expect(JSON.parse(s.data.get(STORAGE_KEY)!).xp).toBe(777);
  });
  it('reset=1 menimpa dengan profil contoh', () => {
    const s = memory({ ...createProfile(NOW), onboarded: true, xp: 777 });
    expect(applyDemoSeed({ search: '?demo=seed&reset=1', storage: s, now: NOW })).toBe(true);
    expect(JSON.parse(s.data.get(STORAGE_KEY)!).xp).toBe(90);
  });
  it('penyimpanan rusak atau tidak tersedia: tidak melempar galat', () => {
    expect(applyDemoSeed({ search: '?demo=seed', storage: { getItem: () => '{rusak', setItem: () => { throw new Error('x'); } } })).toBe(false);
  });
});
