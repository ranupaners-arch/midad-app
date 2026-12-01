import { describe, expect, it } from 'vitest';
import { readFileSync, readdirSync } from 'node:fs';
import { normalizeUiArabic, translatedUi, uiOptionLabel } from './ui';
import messages from './ui.json';
import { activities, questions, SHAHARIL_UNITS } from '../domain/content';

describe('Arabic interface translations', () => {
  it('every interface label actually referenced in JSX has Indonesian and English', () => {
    const files = ['app/src/App.tsx', ...['screens','ui'].flatMap(dir => readdirSync(`app/src/${dir}`).filter(n=>n.endsWith('.tsx')).map(n=>`app/src/${dir}/${n}`))];
    for (const file of files) for (const match of readFileSync(file,'utf8').matchAll(/<UiText\s+text=(?:"([^"]+)"|\{"([^"]+)"\})/g)) {
      const ar = match[1] ?? match[2], value = translatedUi(ar);
      expect(value, `${file}: ${ar}`).not.toBeNull();
      expect(value?.id.trim(), ar).toBeTruthy(); expect(value?.en.trim(), ar).toBeTruthy();
    }
  });
  it('unvocalized labels resolve and native options respect the toggle', () => {
    expect(translatedUi('تحقق')?.id).toBe('Periksa');
    expect(translatedUi('تَحَقَّقْ')?.en).toBe('Check');
    expect(uiOptionLabel('فَاتِحٌ','id',false)).toBe('فَاتِحٌ');
    expect(uiOptionLabel('فَاتِحٌ','en',true)).toBe('فَاتِحٌ — Light');
  });
  it('normalized entries cannot disagree', () => {
    const seen = new Map<string, {id:string;en:string}>();
    for (const [ar, value] of Object.entries(messages)) {
      expect(value.id.trim()).toBeTruthy(); expect(value.en.trim()).toBeTruthy();
      const key = normalizeUiArabic(ar); if(seen.has(key)) expect(value).toEqual(seen.get(key));
      seen.set(key,value);
    }
  });
  it('all shipped lesson prompts and non-answer texts have both translations', () => {
    const values = SHAHARIL_UNITS.flatMap(u=>[u.title,u.subtitle,...u.words,...u.dialogue,u.reading,...(u.readingContent ? [u.readingContent.speaker,...u.readingContent.lines] : []),...activities(u).flatMap(a=>[a.title,...questions(u,a,'id',2).flatMap(q=>[q.prompt,...(q.text?[q.text]:[])])])]);
    for (const value of values) { expect(value.id.trim(),value.ar).toBeTruthy();expect(value.en.trim(),value.ar).toBeTruthy(); }
  });
});
