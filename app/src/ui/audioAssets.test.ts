import { expect, it } from 'vitest';
import { activities, questions, SHAHARIL_UNITS } from '../domain/content';
import { recordingFor } from './audioAssets';

const unit = SHAHARIL_UNITS[1];
const audioKeys = new Set<string>();

for (const language of ['id', 'en'] as const) {
  for (const activity of activities(unit)) {
    for (const question of questions(unit, activity, language)) {
      if (question.word?.audioKey) audioKeys.add(question.word.audioKey);
      if (question.audioKey) audioKeys.add(question.audioKey);
    }
  }
}
for (const line of unit.dialogue) {
  if (line.audioKey) audioKeys.add(line.audioKey);
}

it(`resolves recordings for all ${audioKeys.size} audio keys used by wahdah 2`, () => {
  expect(audioKeys.size).toBeGreaterThan(0);
  const missing = [...audioKeys].sort().filter(key => !recordingFor(key));
  expect(missing, 'Wahdah 2 audio keys without a recording URL').toEqual([]);
});
