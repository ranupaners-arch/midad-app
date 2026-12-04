// Tema splash (index.html) mengikuti pengaturan profil, atau tema sistem, sebelum aplikasi dimuat.
try {
  var theme = (JSON.parse(localStorage.getItem('midad.profile.v1') || '{}') || {}).theme;
  var dark = theme === 'dark' || (theme !== 'light' && matchMedia('(prefers-color-scheme: dark)').matches);
  if (dark) document.documentElement.setAttribute('data-splash', 'dark');
} catch (e) { /* penyimpanan diblokir: pakai splash terang */ }
// Masuk/keluar mode demo memuat ulang halaman: lewati splash sekali (tanda dari skipNextSplash di domain/demo.ts).
try {
  if (sessionStorage.getItem('midad.skipSplash')) { sessionStorage.removeItem('midad.skipSplash'); document.documentElement.setAttribute('data-splash-skip', ''); }
} catch (e) { /* penyimpanan diblokir: splash tampil seperti biasa */ }
