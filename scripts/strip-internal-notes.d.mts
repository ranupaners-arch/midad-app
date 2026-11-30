export const INTERNAL_NOTE_KEY: RegExp;
export function stripInternalNotes(text: string): string;
export function stripInternalNotesPlugin(): { name: string; enforce: 'pre'; transform(code: string, id: string): { code: string; map: null } | null };
