// Splash dari index.html. Di produksi splash hanya tampil selama aplikasi dimuat, lalu dihapus.
// Saat pengembangan (npm run dev) splash disimpan dan ditampilkan lagi setiap progres direset, agar alur pembuka bisa dicoba ulang.
const DEV_MS = 1200;   // lama splash terlihat saat pengembangan
const FADE_MS = 300;

const element = () => document.getElementById('splash');

function hide(splash: HTMLElement) {
  splash.classList.add('hide');
  setTimeout(() => { if (import.meta.env.DEV) splash.hidden = true; else splash.remove(); }, FADE_MS);
}

/** Tutup splash setelah render pertama (saat pengembangan: setelah DEV_MS). */
export function closeSplash() {
  const splash = element();
  if (!splash) return;
  if (import.meta.env.DEV) setTimeout(() => hide(splash), DEV_MS);
  else requestAnimationFrame(() => hide(splash));
}

/** Hanya saat pengembangan: tampilkan splash lagi, misalnya setelah reset progres. */
export function replaySplash() {
  if (!import.meta.env.DEV) return;
  const splash = element();
  if (!splash) return;
  splash.hidden = false;
  splash.classList.remove('hide');
  setTimeout(() => hide(splash), DEV_MS);
}
