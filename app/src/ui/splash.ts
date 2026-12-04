// Splash dari index.html: tampil setiap kali aplikasi dibuka, cukup lama untuk animasi pelayaran singkat,
// dan bisa dilewati dengan sekali ketuk. Saat pengembangan (npm run dev) splash disimpan dan tampil lagi setiap progres direset.
const SHOW_MS = 3600;          // lama splash terlihat sejak halaman mulai dimuat (animasi selesai sekitar 2,4 detik, lalu diam sejenak)
const SHOW_REDUCED_MS = 1500;  // tanpa animasi (pengaturan kurangi gerakan)
const FADE_MS = 600;

const element = () => document.getElementById('splash');
const showFor = () => matchMedia('(prefers-reduced-motion: reduce)').matches ? SHOW_REDUCED_MS : SHOW_MS;
let timer: ReturnType<typeof setTimeout> | undefined;

function hide(splash: HTMLElement) {
  clearTimeout(timer);
  if (splash.classList.contains('hide')) return;
  splash.classList.add('hide');
  setTimeout(() => { if (import.meta.env.DEV) splash.hidden = true; else splash.remove(); }, FADE_MS);
}

/** Tutup splash setelah render pertama, tetapi tidak sebelum animasinya selesai. Ketukan menutupnya lebih awal. */
export function closeSplash() {
  const splash = element();
  if (!splash) return;
  splash.addEventListener('click', () => hide(splash));
  timer = setTimeout(() => hide(splash), Math.max(0, showFor() - performance.now()));
}

/** Hanya saat pengembangan: tampilkan splash lagi (dengan animasinya), misalnya setelah reset progres. */
export function replaySplash() {
  if (!import.meta.env.DEV) return;
  const splash = element();
  if (!splash) return;
  const fresh = splash.cloneNode(true) as HTMLElement;   // salinan baru agar animasi CSS diputar ulang dari awal
  fresh.hidden = false;
  fresh.classList.remove('hide');
  splash.replaceWith(fresh);
  const greeting = document.createElement('script');   // isi ulang sapaan sesuai profil yang baru
  greeting.src = `./splash-greeting.js?replay=${Date.now()}`;
  greeting.onload = () => greeting.remove();
  document.body.appendChild(greeting);
  fresh.addEventListener('click', () => hide(fresh));
  timer = setTimeout(() => hide(fresh), showFor());
}
