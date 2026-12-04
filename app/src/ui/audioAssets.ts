const recordings = import.meta.glob<string>('../assets/audio/*/*.mp3', {
  eager: true,
  import: 'default',
  query: '?url',
});

export function recordingFor(key?: string): string | undefined {
  return key ? recordings[`../assets/audio/${key}.mp3`] : undefined;
}

// Versi lambat (0,75×) tiap klip, dibuat offline dengan rubberband: <nama>-lambat.mp3 di folder yang sama.
// Lebih halus daripada playbackRate 0,75 di browser, yang membuat suara rekaman tersendat dan bergetar.
const slowByUrl = new Map<string, string>();
for (const [path, url] of Object.entries(recordings)) {
  if (!path.endsWith('-lambat.mp3')) continue;
  const base = recordings[path.replace(/-lambat\.mp3$/, '.mp3')];
  if (base) slowByUrl.set(base, url);
}
/** URL versi lambat untuk URL klip biasa; undefined bila tidak ada. */
export const slowRecordingFor = (url?: string): string | undefined => (url ? slowByUrl.get(url) : undefined);
