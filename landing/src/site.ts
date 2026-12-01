// Satu tempat untuk tautan dan teks yang dipakai lintas halaman.
export const APP_URL = import.meta.env.PUBLIC_APP_URL ?? (import.meta.env.PROD ? 'https://midadapp.kukerjain.dev/' : 'http://127.0.0.1:5173/');
export const SITE_NAME = 'Midad';
export const TAGLINE = 'Belajar bahasa Arab, tetes demi tetes.';
export const MASCOTS = [
  { id: 'hudhud', name: 'Hudhud', note: 'Burung pemandu yang berlayar bersamamu.' },
  { id: 'camel', name: 'Unta', note: 'Tenang, kuat, tahan perjalanan jauh.' },
  { id: 'oryx', name: 'Oryx', note: 'Lincah menyusuri gurun.' },
  { id: 'cat', name: 'Kucing', note: 'Teman belajar yang santai.' },
  { id: 'turtle', name: 'Penyu', note: 'Pelan tapi pasti sampai.' },
] as const;
