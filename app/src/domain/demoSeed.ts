import { createProfile, localDay, parseProfile, STORAGE_KEY } from './progress';
import { activities, questions, SHAHARIL_UNITS } from './content';
import type { Profile } from './types';

/**
 * Pintasan demo `?demo=seed` (untuk video dan juri): membuka aplikasi langsung di hiwar Wahdah 1 dengan profil contoh
 * (sudah lewat sambutan, bahasa Indonesia, terjemahan nyala, kosakata dan pola Wahdah 1 serta kosakata sesi 2 selesai).
 *
 *  - Tanpa `?demo=seed` perilaku aplikasi TIDAK berubah.
 *  - Aman untuk data nyata: profil yang sudah selesai sambutan TIDAK ditimpa. Pengisian hanya terjadi bila belum ada profil
 *    atau sambutan belum selesai. Untuk memulai ulang (mis. pengambilan video kedua) tambahkan `&reset=1`:
 *    `?demo=seed&reset=1` MENIMPA profil dengan profil contoh. `reset` dihapus dari alamat setelah dipakai.
 *  - `&baris=N` (1-12): hiwar dibuka di baris N lewat sesi tersimpan («lanjutkan dari posisi terakhir»); baris sebelumnya dianggap
 *    sudah dijawab benar, jadi penutup tidak tampak gagal. Hanya alat demo; tidak ada di alur nyata.
 *  - `&aktivitas=<id>` (mis. `reading` untuk bacaan; bawaan `dialogue`) dan `&soal=N` (sama dengan `baris`): membuka aktivitas itu di soal N;
 *    semua aktivitas sebelumnya dianggap selesai (XP 30 tiap aktivitas). Contoh: `?demo=seed&reset=1&aktivitas=reading&soal=5` = soal bacaan q05.
 *  - Nilai profil contoh konsisten dengan aturan aplikasi: kurma 0 (kurma baru dari peti hiwar +10 dan ujian wahdah +30), XP 90
 *    (3 aktivitas selesai x 30), rentetan 1 hari, kata di dua sesi kosakata yang selesai sudah dikuasai (3/3).
 */
export const DEMO_SEED_DEFAULT = 'dialogue';
export const DEMO_SEED_HASH = `#/unit/1/lesson/${DEMO_SEED_DEFAULT}`;
export const DEMO_SEED_DONE = ['u1:vocab-1', 'u1:pattern', 'u1:vocab-2'];   // aktivitas sebelum hiwar
const lessonIds = (): string[] => activities(SHAHARIL_UNITS[0]).map(a => a.id);
export const demoSeedHash = (aktivitas: string) => `#/unit/1/lesson/${aktivitas}`;

export function demoSeedParams(search: string): { seed: boolean; reset: boolean; baris: number; aktivitas: string } {
  const q = new URLSearchParams(search), n = Number(q.get('baris') ?? q.get('soal')), a = q.get('aktivitas') ?? DEMO_SEED_DEFAULT;
  return { seed: q.get('demo') === 'seed', reset: q.get('reset') === '1', baris: Number.isInteger(n) && n >= 1 ? n : 1, aktivitas: lessonIds().slice(1).includes(a) || a === DEMO_SEED_DEFAULT ? a : DEMO_SEED_DEFAULT };
}

export function seededProfile(now = new Date(), baris = 1, aktivitas = DEMO_SEED_DEFAULT): Profile {
  const unit = SHAHARIL_UNITS[0], list = activities(unit), target = list.find(a => a.id === aktivitas) ?? list.find(a => a.id === DEMO_SEED_DEFAULT)!;
  const before = list.slice(0, list.indexOf(target)), done = before.map(a => `u1:${a.id}`);
  const mastery = Object.fromEntries(before.flatMap(a => a.words ?? []).map(w => [w.idKey, 3]));
  const base: Profile = { ...createProfile(now), onboarded: true, curriculum: 'shaharil', language: 'id', translation: true, dates: 0, xp: 30 * before.length, activityDays: [localDay(now)], completedActivities: done, mastery };
  const bank = questions(unit, target, 'id'), cursor = Math.min(baris, bank.length) - 1;
  if (cursor < 1) return base;
  return { ...base, session: { unitId: unit.id, activityId: target.id, questionVersion: 2, cursor, answers: bank.slice(0, cursor).map(q => ({ questionId: q.id, correct: true, skipped: false, hinted: false })), hintAt: null } };
}

type Env = { search: string; storage: Pick<Storage, 'getItem' | 'setItem'>; now?: Date };
/** Mengisi profil contoh bila perlu. Mengembalikan true bila profil ditulis (pemanggil lalu membuka hiwar). */
export function applyDemoSeed({ search, storage, now = new Date() }: Env): boolean {
  const { seed, reset, baris, aktivitas } = demoSeedParams(search);
  if (!seed) return false;
  try {
    const raw = storage.getItem(STORAGE_KEY);
    const existing = raw ? parseProfile(JSON.parse(raw)) : null;
    if (existing?.onboarded && !reset) return false;
    storage.setItem(STORAGE_KEY, JSON.stringify(seededProfile(now, baris, aktivitas)));
    return true;
  } catch { return false; }   // penyimpanan tidak tersedia: aplikasi berjalan biasa
}

/** Dipanggil sekali di main.tsx sebelum aplikasi digambar. */
export function runDemoSeed(): void {
  try {
    if (!applyDemoSeed({ search: location.search, storage: localStorage })) return;
    const url = new URL(location.href);
    url.searchParams.delete('reset'); url.searchParams.delete('baris'); url.searchParams.delete('soal'); url.searchParams.delete('aktivitas'); url.hash = demoSeedHash(demoSeedParams(location.search).aktivitas);
    history.replaceState(null, '', url.toString());
  } catch { /* abaikan */ }
}
