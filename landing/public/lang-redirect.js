// Bahasa otomatis dari bahasa browser: hanya di "/" dan hanya bila pengunjung belum pernah memilih bahasa sendiri.
// Browser berbahasa Indonesia ke /id/, Arab ke /ar/, selain itu tetap di versi Inggris. Perayap mesin pencari tidak dialihkan.
(function () {
  try {
    if (location.pathname !== '/' || localStorage.getItem('midad.lang') || navigator.webdriver || /bot|crawl|spider|slurp|preview/i.test(navigator.userAgent)) return;
    var langs = navigator.languages && navigator.languages.length ? navigator.languages : [navigator.language || ''];
    for (var i = 0; i < langs.length; i++) {
      var code = String(langs[i]).toLowerCase().split('-')[0];
      if (code === 'en') return;
      if (code === 'id' || code === 'ar') { location.replace('/' + code + '/' + location.search + location.hash); return; }
    }
  } catch (e) { /* penyimpanan diblokir: tetap di halaman ini */ }
})();
