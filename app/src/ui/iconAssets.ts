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
export const iconImageUrl = (name: string): string | undefined => illustratedIconUrl(name) ?? rasterFiles[`../assets/icons/${name}.webp`];
