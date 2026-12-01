import { existsSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import source from './placement.json' with { type: 'json' };
import { placementQuestions } from './placement';

// Klip soal dengar tes tahdid: hanya soal listen-pick punya audioKey placement/<id>, dan berkasnya ada.
describe('audio tes tahdid', () => {
  const all = [1, 2].flatMap(level => placementQuestions(level, 'id'));
  const listen = all.filter(q => q.kind === 'listen');
  it('setiap soal dengar punya kunci placement/<id> dan klipnya ada di repo', () => {
    expect(listen.map(q => q.id)).toEqual(source.items.filter(i => i.type === 'listen-pick').map(i => i.id));
    expect(listen.length).toBe(4);
    for (const q of listen) { expect(q.audioKey).toBe(`placement/${q.id}`); expect(existsSync(`app/src/assets/audio/${q.audioKey}.mp3`), q.id).toBe(true); }
  });
  it('soal lain (susun kata, jodohkan, harakat) tidak punya kunci audio', () => {
    for (const q of all.filter(q => q.kind !== 'listen')) expect(q.audioKey, q.id).toBeUndefined();
  });
});
