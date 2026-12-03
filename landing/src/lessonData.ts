// Kosakata Wahdah 1 yang dipakai di landing, diambil langsung dari materi aplikasi agar teks dan rekaman selalu sama.
import shaharil from '../../app/src/domain/shaharil.json';
import type { Lang } from './i18n';

type Word = { id: string; ar: string; tr: { id: string; en: string } };
const unit1 = (shaharil as { vocab: Word[] }[])[0].vocab;
const pick = (id: string) => unit1.find(w => w.id === id)!;

/** Arti kata dalam bahasa halaman. Halaman Arab memakai arti bahasa Inggris. */
const meaningOf = (word: Word, lang: Lang) => (lang === 'id' ? word.tr.id : word.tr.en);

export const wordsFor = (lang: Lang, ids: string[]) => ids.map(id => {
  const word = pick(id);
  return { id, ar: word.ar, meaning: meaningOf(word, lang), audio: `/audio/w01/${id}.mp3` };
});

type Line = { id: string; speaker: string; ar: string; tr: { id: string; en: string } };
const dialogue1 = (shaharil as unknown as { dialogue: Line[] }[])[0].dialogue;

/** Baris percakapan Wahdah 1 beserta terjemahan; halaman Arab memakai terjemahan bahasa Inggris. */
export const dialogueFor = (lang: Lang, ids: string[]) => ids.map(id => {
  const line = dialogue1.find(l => l.id === id)!;
  return { id, speaker: line.speaker, ar: line.ar, translation: lang === 'id' ? line.tr.id : line.tr.en, audio: `/audio/w01/${id}.mp3` };
});
