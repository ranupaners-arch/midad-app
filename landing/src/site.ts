// Satu tempat untuk tautan yang dipakai lintas halaman. Teks per bahasa ada di i18n.ts.
export const APP_URL = import.meta.env.PUBLIC_APP_URL ?? (import.meta.env.PROD ? 'https://app.midad.web.id/' : 'http://127.0.0.1:5173/');
export const SITE_NAME = 'Midad';
// Pemegang hak cipta yang tampil di footer: © <tahun> Midad For Arabic Labs.
export const COPYRIGHT_HOLDER = 'Midad For Arabic Labs';
// Tujuan form ulasan di footer (mailto).
export const FEEDBACK_EMAIL = 'halo@midad.web.id';

// Versi query pada og:image. Naikkan setelah merender ulang public/og/midad.png
// supaya pratinjau di WhatsApp, X, Facebook, dan sejenisnya tidak memakai cache lama.
export const OG_IMAGE_VERSION = 'mockup-hp-1';

export function ogImageUrl(site: URL | string | undefined): URL {
  const url = new URL('/og/midad.png', site);
  url.searchParams.set('v', OG_IMAGE_VERSION);
  return url;
}
