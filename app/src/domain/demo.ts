export type DemoMode = 'journey' | 'explore' | 'seed';

export function demoMode(search = globalThis.location?.search ?? ''): DemoMode | null {
  const mode = new URLSearchParams(search).get('demo');
  if (mode === 'journey' || mode === 'explore' || mode === 'seed') return mode;
  // Legacy fixture URLs used by browser tests still exercise the original economy.
  if (mode === '1' && import.meta.env?.PROD) return 'explore';
  return null;
}

export const demoProfileKey = (mode: DemoMode) => `midad.demo.${mode}.v1`;

export function demoUnlockAll(): boolean {
  const search = globalThis.location?.search ?? '';
  const mode = demoMode(search);
  if (mode) return mode === 'explore';
  if (!import.meta.env?.DEV) return false;
  const value = new URLSearchParams(search).get('demo');
  if (value === '0') return false;
  if (value === '1') return true;
  const env = import.meta.env.VITE_DEMO_UNLOCK_ALL;
  return env === '1' || env === 'true';
}

export function demoLink(mode: DemoMode | null): string {
  const url = new URL(window.location.href);
  for (const key of ['demo', 'reset', 'baris', 'soal', 'aktivitas']) url.searchParams.delete(key);
  if (mode) url.searchParams.set('demo', mode);
  url.hash = mode === 'journey' ? '/welcome' : mode === 'explore' ? '/' : '/profile';
  return url.href;
}

/** Masuk/keluar demo memuat ulang halaman: tandai sesi agar splash tidak diputar lagi (dibaca public/splash-theme.js). */
export function skipNextSplash() {
  try { sessionStorage.setItem('midad.skipSplash', '1'); } catch { /* penyimpanan diblokir: splash tetap tampil */ }
}
