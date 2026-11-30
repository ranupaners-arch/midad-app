import { existsSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { activities, questions, SHAHARIL_UNITS } from './content';
import { isMicActive, registerMic } from '../updateGuard';

describe('klip bacaan W1 (r01-r06)', () => {
  const unit = SHAHARIL_UNITS[0];
  it('satu klip per kalimat bacaan, urut r01..r06, dan setiap berkas ada di repo', () => {
    expect(unit.readingClips).toEqual(['w01/r01', 'w01/r02', 'w01/r03', 'w01/r04', 'w01/r05', 'w01/r06']);
    for (const key of unit.readingClips!) expect(existsSync(`app/src/assets/audio/${key}.mp3`), key).toBe(true);
    const lines = unit.reading.ar.split('\n');
    expect(lines.length - unit.readingClips!.length, 'baris konteks + satu baris per kalimat').toBe(1);
    expect(lines.slice(-6).every((line, i) => line.startsWith(`${i + 1}. `))).toBe(true);
  });
  it('soal bacaan membawa kunci klip; soal lain tidak', () => {
    const reading = activities(unit).find(a => a.kind === 'reading')!;
    for (const q of questions(unit, reading, 'id')) expect(q.readingClips).toEqual(unit.readingClips);
    const dialogue = activities(unit).find(a => a.kind === 'dialogue')!;
    for (const q of questions(unit, dialogue, 'id')) expect(q.readingClips).toBeUndefined();
  });
  it('mikrofon aktif terdeteksi lewat registerMic', () => {
    let on = false; const off = registerMic(() => on);
    expect(isMicActive()).toBe(false); on = true; expect(isMicActive()).toBe(true); off(); expect(isMicActive()).toBe(false);
  });
});
