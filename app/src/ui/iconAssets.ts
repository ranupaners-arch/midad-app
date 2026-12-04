// Illustrated SVGs replace the original line icons. WebP artwork (app/src/assets/icons): dates, lantern, and the
// newer lock, globe (map), person (profile), route (journey ship), and translate icons.
// Settings rows: language, sound-effects, appearance, microphone, help. Unit activities: vocabulary, reading, dialogue, practice.
const illustratedFiles = import.meta.glob<string>('../../../design-system/assets/ikon/illustrated/*.svg', { eager: true, import: 'default', query: '?url' });
const rasterFiles = import.meta.glob<string>('../assets/icons/*.webp', { eager: true, import: 'default', query: '?url' });
const illustratedNames: Record<string, string> = {
  star: 'star', book: 'book', compass: 'compass', chest: 'chest', drop: 'ink-drop',
  trophy: 'trophy', pen: 'qalam', wardrobe: 'wardrobe',
};
export const illustratedIconUrl = (name: string): string | undefined => {
  const file = illustratedNames[name];
  return file ? illustratedFiles[`../../../design-system/assets/ikon/illustrated/${file}.svg`] : undefined;
};
// Nama ikon lama yang kini memakai gambar baru (gemini-2): tombol audio, mikrofon, info (?), dan sapaan/percakapan.
const rasterAliases: Record<string, string> = { sound: 'sound-effects', mic: 'microphone', question: 'help', greeting: 'dialogue' };
export const iconImageUrl = (name: string): string | undefined => illustratedIconUrl(name) ?? rasterFiles[`../assets/icons/${rasterAliases[name] ?? name}.webp`];

/** Gambar landmark kota (landmark-jakarta) dan bendera negara (flag-srilanka); undefined bila belum ada asetnya. */
const slug = (name: string) => name.toLowerCase().replace(/[^a-z]/g, '');
export const landmarkUrl = (city: string): string | undefined => rasterFiles[`../assets/icons/landmark-${slug(city)}.webp`];
export const flagUrl = (country: string): string | undefined => rasterFiles[`../assets/icons/flag-${slug(country)}.webp`];

/** Ikon per jenis kegiatan: dipakai di daftar kegiatan unit dan di kartu "Lanjutkan belajarmu", supaya selalu sama. */
export const activityIcons: Record<string, string> = { vocabulary: 'vocabulary', pattern: 'pen', dialogue: 'dialogue', reading: 'reading', practice: 'practice', quiz: 'trophy' };
