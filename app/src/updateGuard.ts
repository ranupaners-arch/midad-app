// Pembaruan otomatis saat startup (pwa.tsx): komponen yang sedang «sibuk» menunda pembaruan supaya tidak memotong mikrofon aktif, audio yang diputar,
// atau jawaban yang baru dikunci. Pembaruan hanya dicoba dalam jendela startup; sesudahnya tetap lewat banner (persetujuan pengguna).
export const STARTUP_WINDOW_MS = 15000;      // sejak navigasi (performance.now())
export const AUTO_UPDATE_KEY = 'midad.autoUpdate';   // sessionStorage: satu percobaan otomatis per sesi tab (mencegah loop muat ulang)
const busy = new Set<() => boolean>();
export function registerBusy(check: () => boolean): () => void { busy.add(check); return () => { busy.delete(check); }; }
export const isBusy = (): boolean => [...busy].some(check => { try { return check(); } catch { return false; } });

// Mikrofon aktif: audio bacaan tidak boleh mulai (dan mikrofon tidak boleh bertabrakan dengan audio).
const mics = new Set<() => boolean>();
export function registerMic(check: () => boolean): () => void { mics.add(check); return () => { mics.delete(check); }; }
export const isMicActive = (): boolean => [...mics].some(check => { try { return check(); } catch { return false; } });
