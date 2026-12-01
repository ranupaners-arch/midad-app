import messages from './ui.json';
import type { Language, Localized } from '../domain/types';

export const normalizeUiArabic = (text: string) => text.replace(/[\u064b-\u065f\u0670\u0640]/gu, '').replace(/\s+/g, ' ').trim();
const catalog = new Map(Object.entries(messages).map(([ar, value]) => [normalizeUiArabic(ar), value]));
export function translatedUi(text: string): Localized | null {
  const entry = catalog.get(normalizeUiArabic(text));
  return entry ? { ar: text, ...entry } : null;
}
/** Native select options only accept text, so their translation stays on one line. */
export function uiOptionLabel(text: string, language: Language, enabled: boolean): string {
  const value = translatedUi(text);
  return enabled && value ? `${text} — ${value[language]}` : text;
}
