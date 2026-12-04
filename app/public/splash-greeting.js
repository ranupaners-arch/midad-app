// Splash (index.html): sapaan Arab sesuai waktu dan rentetan hari belajar, supaya setiap pembukaan terasa berbeda
// sekaligus mengulang kosakata Wahdah 1. Pengguna baru (belum ada profil) tetap melihat tagline «أَبْحِرْ مَعَ الْهُدْهُدِ».
(function () {
  var greeting = document.getElementById('splash-greeting');
  var translation = document.getElementById('splash-greeting-tr');
  var streakLine = document.getElementById('splash-streak');
  if (!greeting || !translation || !streakLine) return;
  var profile = null;
  try { profile = JSON.parse(localStorage.getItem('midad.profile.v1') || 'null'); } catch (e) { /* penyimpanan diblokir */ }
  var lang = profile && profile.language === 'en' ? 'en' : 'id';
  var showTranslation = !profile || profile.translation !== false;
  var setText = function (el, ar, tr) {
    el.firstChild.nodeValue = ar;
    var small = el.querySelector('small');
    if (small) small.textContent = showTranslation ? tr : '';
  };

  if (!profile || !profile.onboarded) {
    setText(greeting, 'أَبْحِرْ مَعَ الْهُدْهُدِ', lang === 'en' ? 'Sail with the Hoopoe' : 'Berlayarlah bersama Hudhud');
    return;
  }

  var hour = new Date().getHours();
  var phrase = hour >= 4 && hour < 12 ? ['صَبَاحُ الْخَيْرِ', 'Selamat pagi', 'Good morning']
    : hour >= 12 && hour < 21 ? ['مَسَاءُ الْخَيْرِ', 'Selamat sore', 'Good evening']
    : ['لَيْلَةٌ سَعِيدَةٌ', 'Selamat malam', 'Good night'];
  setText(greeting, phrase[0], lang === 'en' ? phrase[2] : phrase[1]);

  // Rentetan hari belajar, sama dengan streak() di app/src/domain/progress.ts.
  var dayNumber = function (day) { var p = String(day).split('-'); return Date.UTC(+p[0], +p[1] - 1, +p[2]) / 86400000; };
  var now = new Date();
  var today = Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()) / 86400000;
  var days = {};
  (Array.isArray(profile.activityDays) ? profile.activityDays : []).forEach(function (d) { days[dayNumber(d)] = true; });
  var cursor = days[today] ? today : today - 1, count = 0;
  while (days[cursor]) { count++; cursor--; }
  if (count >= 2) {
    var arabic = String(count).replace(/\d/g, function (d) { return '٠١٢٣٤٥٦٧٨٩'[d]; });
    // Bentuk bilangan Arab: 2 (mutsanna), 3 sampai 10 (jamak), 11 ke atas (tamyiz tunggal manshub).
    streakLine.textContent = count === 2 ? 'يَوْمَانِ مُتَتَالِيَانِ' : count <= 10 ? arabic + ' أَيَّامٍ مُتَتَالِيَةٍ' : arabic + ' يَوْمًا مُتَتَالِيًا';
    if (showTranslation) {
      var small = document.createElement('small');
      small.textContent = lang === 'en' ? count + ' days in a row' : count + ' hari berturut-turut';
      streakLine.appendChild(small);
    }
  }
})();
