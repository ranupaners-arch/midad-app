// Ubah berkas konten wahdah (wahdah1.json ... wahdah3.json) dari tim konten menjadi app/src/domain/shaharil.json (format ringkas yang dibaca aplikasi).
// Teks Arab disalin apa adanya dari berkas konten; skrip tidak menulis Arab sendiri.
// Pakai: node scripts/sync-shaharil-content.mjs <folder-konten> [--stem-ar=<berkas.json>]
//   <folder-konten> berisi wahdah1.json, wahdah2.json, wahdah3.json
//   Kalimat tanya Arab soal qiraah: q.ar, lalu q.promptAr (berkas konten v7+), lalu --stem-ar, lalu yang lama bila soal tidak berubah.
//   --stem-ar: berkas JSON {"w1:q04": "<kalimat tanya Arab>", ...}; hanya dipakai untuk soal qiraah yang di berkas konten tidak punya kalimat tanya Arab (ar = null)
//              dan yang kalimat tanyanya berubah; soal yang tidak berubah memakai kalimat tanya yang sudah ada di shaharil.json.
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const target = join(root, 'app/src/domain/shaharil.json');
const args = process.argv.slice(2), content = args.find(a => !a.startsWith('--')), stemFile = args.find(a => a.startsWith('--stem-ar='))?.slice(10);
if (!content) { console.error('Pemakaian: node scripts/sync-shaharil-content.mjs <folder-konten> [--stem-ar=<berkas.json>]'); process.exit(1); }
const read = p => JSON.parse(readFileSync(p, 'utf8').replace(/^﻿/, ''));
const existing = read(target), stems = stemFile ? read(stemFile) : {};
// Terjemahan (Indonesia/Inggris, bukan Arab) untuk kalimat tanya Arab yang berubah di berkas konten: berkas konten hanya memberi petunjuk umum "Jawab pertanyaan ini."
const TERJEMAHAN_STEM = {
  'w2:q02': { id: 'Apakah Nur seorang pelajar?', en: 'Is Nur a student?' },
  'w2:q05': { id: 'Apakah Yuki dari Indonesia?', en: 'Is Yuki from Indonesia?' },
};
const missing = [], out = [1, 2, 3].map(n => {
  const v = read(join(content, `wahdah${n}.json`)), old = existing.find(u => u.wahdah === v.wahdah);
  const hiwar = [v.hiwar, ...(v.hiwarExtra ?? [])];
  const questions = v.qiraah.questions.map(q => {
    const key = `w${n}:${q.id}`, before = old?.qiraah.questions.find(x => x.id === q.id);
    const ar = q.ar ?? q.promptAr ?? stems[key] ?? (before && q.prompt.id === before.prompt.id ? before.ar : undefined);   // soal tak berubah: pakai yang lama
    if (!ar) missing.push(`${key} (${q.prompt.id})`);
    const prompt = q.ar && before?.ar === q.ar ? before.prompt : (q.ar ? (TERJEMAHAN_STEM[key] ?? q.prompt) : q.prompt);
    return { id: q.id, ar: ar ?? '', prompt, options: q.options.map(({ ar: oa, tr, correct }, i) => { const oar = oa ?? (before?.options.find(o => o.tr?.id === tr?.id)?.ar); return { ...(oar !== undefined ? { ar: oar } : {}), ...(tr ? { tr } : {}), correct }; }) };   // pilihan tanpa Arab di berkas konten: pakai Arab lama bila artinya sama
  });
  return {
    wahdah: v.wahdah, title: v.title, canDo: v.canDo,
    vocab: v.vocab.map(({ id, ar, tr, digit }) => ({ id, ar, tr, digit: digit ?? null })),
    patterns: v.patterns.map(({ ar, tr }) => ({ ar, tr })),
    dialogue: hiwar.flatMap(h => h.lines.map(x => ({ ar: x.ar, tr: x.tr, speaker: h.speakers.find(s => s.id === x.speaker).name, id: x.id }))),
    qiraah: { sentences: v.qiraah.sentences.map(({ ar, tr }) => ({ ar, tr })), questions, ...(v.qiraah.context ? { context: v.qiraah.context } : {}) },
    exam: v.exam,
  };
});
if (missing.length) { console.error('Kalimat tanya Arab belum ada untuk soal qiraah berikut (beri lewat --stem-ar):\n  ' + missing.join('\n  ')); process.exit(2); }
writeFileSync(target, JSON.stringify(out, null, 2) + '\n');
console.log('shaharil.json: 3 wahdah,', out.map(u => `${u.dialogue.length} baris hiwar`).join(', '));
