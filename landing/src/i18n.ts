// Teks landing dalam tiga bahasa. Bahasa Indonesia adalah bawaan di "/", bahasa lain di "/en/" dan "/ar/".
export const LANGS = ['id', 'en', 'ar'] as const;
export type Lang = (typeof LANGS)[number];
export const DEFAULT_LANG: Lang = 'id';
export const LANG_LABEL: Record<Lang, { short: string; name: string }> = {
  id: { short: 'ID', name: 'Bahasa Indonesia' },
  en: { short: 'EN', name: 'English' },
  ar: { short: 'ع', name: 'العربية' },
};
export const dirOf = (lang: Lang) => (lang === 'ar' ? 'rtl' : 'ltr');

/** Alamat halaman dalam bahasa tertentu. `path` selalu diawali "/" (mis. "/", "/tentang", "/#fitur"). */
export function localePath(lang: Lang, path: string) {
  return lang === DEFAULT_LANG ? path : `/${lang}${path}`;
}

/** Bahasa dan alamat tanpa awalan bahasa, dari URL yang sedang dibuka. */
export function parseLocale(pathname: string): { lang: Lang; path: string } {
  const match = pathname.match(/^\/(en|ar)(\/.*)?$/);
  return match ? { lang: match[1] as Lang, path: match[2] || '/' } : { lang: DEFAULT_LANG, path: pathname };
}

const id = {
  tagline: 'Belajar bahasa Arab, tetes demi tetes.',
  skip: 'Lewati ke konten',
  nav: { home: 'beranda', main: 'Utama', try: 'Coba', faq: 'FAQ', features: 'Fitur', journey: 'Rihlah', mascots: 'Maskot', login: 'Masuk', start: 'Mulai belajar', language: 'Pilih bahasa' },
  footer: { label: 'Jelajahi Midad', about: 'Tentang Midad', privacy: 'Privasi', ai: 'Penggunaan AI', desc: 'Aplikasi web belajar bahasa Arab untuk pemula, berlayar bersama Hudhud dari Nusantara ke Oman.', learn: 'Belajar', help: 'Bantuan', info: 'Tentang', licenses: 'Lisensi ikon', demo: 'Coba mode demo', language: 'Bahasa situs', review: { title: 'Bagaimana Midad menurutmu?', placeholder: 'Tulis ulasan atau saranmu…', options: [{ id: 'like', label: 'Suka', placeholder: 'Apa yang paling kamu suka? (boleh dikosongkan)' }, { id: 'idea', label: 'Ada saran', placeholder: 'Apa yang bisa kami perbaiki?' }, { id: 'bug', label: 'Ada masalah', placeholder: 'Di halaman apa, dan apa yang terjadi?' }], send: 'Kirim ulasan lewat email', note: 'Tombol panah membuka aplikasi email dengan ulasanmu.', subject: 'Ulasan Midad', page: 'Halaman', thanks: 'Terima kasih! Aplikasi email sudah dibuka. Kirim pesannya dari sana.', again: 'Tulis ulasan lain' } },
  hero: {
    eyebrow: 'Aplikasi web belajar bahasa Arab untuk pemula',
    title: ['Dengar, baca, ', 'ucapkan Arabmu', '.'],
    lead: 'Midad adalah aplikasi belajar bahasa Arab bergaya game, berjalan langsung di browser. Kamu belajar kosakata, mendengar percakapan, lalu melatih ucapan bersama Hudhud, dengan terjemahan bahasa Indonesia di setiap langkah. Mulai dari tiga wahdah pertama dalam pelayaran dari Nusantara menuju Oman.',
    try: 'Mulai belajar gratis',
    demo: 'Coba mode demo',
    chips: 'Ketuk kata di samping untuk mendengarnya',
    facts: [
      { icon: 'no-account', t: 'Tanpa akun dan tanpa biaya' },
      { icon: 'device', t: 'Progres tersimpan otomatis di perangkat ini' },
      { icon: 'offline', t: 'Pelajaran yang tersimpan bisa dipakai offline' },
    ],
  },
  preview: {
    title: 'Kenali kata, lalu gunakan dalam percakapan.',
    lead: 'Dengarkan contoh, baca artinya, dan ulangi dengan suaramu. Pilihan terjemahan membantu saat kamu membutuhkannya.',
    note: 'Tampilan dari Wahdah 1 di aplikasi Midad.',
    shots: [
      { alt: 'Kartu kosakata pagi dengan ilustrasi, arti, dan tombol dengarkan', caption: 'Kenali kosakata', d: 'Setiap kata baru tampil dengan gambar, tulisan Arab berharakat, arti, dan tombol dengar.' },
      { alt: 'Latihan salam dengan contoh audio dan tombol mikrofon untuk mengulangi kalimat', caption: 'Latih percakapan', d: 'Dengarkan kalimat percakapan, lalu ucapkan sendiri dengan bantuan mikrofon.' },
    ],
  },
  features: {
    eyebrow: 'Kenapa Midad',
    title: 'Apa bedanya dengan situs belajar Arab lain?',
    lead: 'Midad dibuat untuk pemula berbahasa Indonesia yang ingin terbiasa dengan bahasa Arab sejak hari pertama.',
    demo: { show: 'Tampilkan terjemahan', hide: 'Sembunyikan terjemahan', listen: 'Dengar kalimat ini', note: 'Coba tombol terjemahan, sama seperti di aplikasi.' },
    items: [
      { icon: 'book', t: 'Arab langsung, dengan terjemahan Indonesia', d: 'Materi dan tombol tampil dalam bahasa Arab, disertai arti bahasa Indonesia. Kamu terbiasa membaca Arab sejak awal tanpa tersesat.' },
      { icon: 'journey', t: 'Rihlah: belajar sebagai perjalanan', d: 'Setiap wahdah adalah pelabuhan. Selesaikan kuis untuk membuka rute berikutnya di peta dunia.' },
      { icon: 'repeat-badge', t: 'Pengulangan dari kesalahanmu', d: 'Jawaban yang salah masuk daftar ulang, jadi kamu berlatih tepat di bagian yang masih lemah.' },
      { icon: 'listen-badge', t: 'Dengar dan ucapkan', d: 'Setiap kosakata dan kalimat percakapan punya audio, ditambah latihan bicara dengan pengenalan suara bila perangkatmu mendukung.' },
      { icon: 'offline', t: 'Tetap jalan tanpa internet', d: 'Pasang sebagai aplikasi. Progresmu tersimpan di perangkat dan bisa diekspor kapan saja.' },
    ],
  },
  journey: {
    eyebrow: 'Rihlah',
    title: '64 level, empat marhalah, satu pelayaran',
    lead: 'Kurikulum diselaraskan dengan tingkat A1 sampai B2. Versi demo saat ini memuat tiga wahdah pertama; sisanya dalam pengerjaan.',
    labels: { pick: 'Pilih etape', levels: 'Level', ports: 'Pelabuhan', ride: 'Kendaraan', goal: 'Yang bisa kamu lakukan di akhir marhalah', vocab: 'kosakata', available: 'Wahdah 1–3 sudah bisa dicoba di demo', soon: 'Sedang disiapkan', start: 'Mulai dari sini' },
  },
  mascots: {
    eyebrow: 'Teman belajar',
    title: 'Pilih temanmu, ubah warnanya',
    lead: 'Hudhud menemanimu sejak hari pertama. Teman lain terbuka seiring kemajuan belajarmu. Coba pilih hewan dan warnanya di sini.',
    color: 'Warna', yours: 'Sudah milikmu', unlock: 'Cara membuka',
    items: [
      { id: 'hudhud', name: 'Hudhud', note: 'Burung pemandu yang berlayar bersamamu.', unlock: 'Langsung tersedia' },
      { id: 'camel', name: 'Unta', note: 'Tenang, kuat, tahan perjalanan jauh.', unlock: 'Lulus wahdah kedua' },
      { id: 'turtle', name: 'Penyu', note: 'Pelan tapi pasti sampai.', unlock: 'Belajar 7 hari berturut-turut' },
      { id: 'cat', name: 'Kucing', note: 'Teman belajar yang santai.', unlock: 'Ditukar dengan 200 kurma' },
      { id: 'oryx', name: 'Oryx', note: 'Lincah menyusuri gurun.', unlock: 'Tiba di Oman, level 17' },
    ],
    colors: { orange: 'Jingga', teal: 'Biru pirus', pink: 'Merah muda', sky: 'Biru langit', lavender: 'Ungu', mint: 'Hijau mint', ginger: 'Pirang kemerahan', grey: 'Abu-abu', black: 'Hitam', sand: 'Warna pasir', cream: 'Krem', brown: 'Cokelat', white: 'Putih', green: 'Hijau', sea: 'Biru', olive: 'Hijau zaitun', coral: 'Merah koral', rose: 'Merah muda terang' },
  },
  rewards: {
    eyebrow: 'Tetap semangat',
    title: 'Setiap usaha ada hadiahnya',
    lead: 'Coba simulasi di bawah. Di aplikasi, hadiah ini kamu kumpulkan dengan belajar, lalu dipakai untuk membuka teman dan pakaian baru.',
    sim: 'Simulasi',
    reset: 'Ulangi simulasi',
    actions: { study: 'Belajar hari ini', quiz: 'Lulus kuis wahdah', chest: 'Buka peti harta' },
    items: [
      { id: 'lantern', name: 'Lentera', unit: 'hari', d: 'Menyala setiap hari kamu belajar. Hari berturut-turut membuat lenteramu terus menyala.' },
      { id: 'dates', name: 'Kurma', unit: 'kurma', d: 'Didapat saat lulus kuis wahdah pertama kali (30 kurma, ditambah 20 bila nilainya 95 ke atas) dan dari peti harta (10 kurma).' },
      { id: 'star', name: 'Bintang', unit: 'XP', d: 'Poin pengalaman. Kamu mendapat 30 XP setiap pertama kali lulus kuis wahdah.' },
    ],
    unlocks: { turtle: 'Tujuh hari berturut-turut: Penyu terbuka!', cat: '200 kurma terkumpul: kamu bisa menukarnya dengan Kucing.' },
  },
  lesson: {
    eyebrow: 'Coba sekarang',
    title: 'Satu pelajaran kecil, langsung di sini',
    lead: 'Begini cara belajar di Midad: lihat, dengar, lalu ulangi. Kata, gambar, dan audionya diambil dari Wahdah 1 di aplikasi.',
    steps: [
      { t: 'Lihat', d: 'Perhatikan gambar, tulisan Arab, dan artinya.' },
      { t: 'Dengar', d: 'Putar audionya. Pakai versi pelan bila perlu.' },
      { t: 'Ulangi', d: 'Ucapkan kata itu dengan suaramu, lalu dengarkan lagi untuk membandingkan.' },
    ],
    pick: 'Pilih kata', listen: 'Dengar', slow: 'Putar pelan', said: 'Sudah saya ucapkan', meaning: 'Artinya',
    quizTitle: 'Uji dirimu', quizPrompt: 'Apa arti kata ini?', correct: 'Benar!', wrong: 'Belum tepat. Jawabannya', next: 'Soal berikutnya', again: 'Ulangi kuis',
    score: 'benar dari', done: 'Kamu sudah mengenal tiga kata pertama Wahdah 1. Masih ada salam, percakapan, dan bacaan di aplikasi.', cta: 'Lanjutkan di aplikasi',
  },
  faq: {
    eyebrow: 'Pertanyaan',
    title: 'Yang sering ditanyakan',
    items: [
      { q: 'Apakah Midad gratis?', a: 'Ya. Versi demo saat ini bisa dipakai tanpa biaya dan tanpa iklan.' },
      { q: 'Apakah saya perlu membuat akun?', a: 'Tidak. Buka aplikasinya dan langsung belajar. Akun dan sinkronisasi antarperangkat masih disiapkan.' },
      { q: 'Di mana progres saya disimpan?', a: 'Di browser perangkat yang kamu pakai. Progres hilang bila data browser dihapus, jadi simpan cadangan dari halaman profil sebelum berganti perangkat.' },
      { q: 'Bisa dipakai tanpa internet?', a: 'Bisa, setelah aplikasi dibuka sekali saat online. Pasang sebagai aplikasi agar lebih mudah dibuka. Latihan ucapan memakai pengenalan suara browser dan mungkin tetap butuh internet.' },
      { q: 'Midad cocok untuk siapa?', a: 'Untuk pemula yang ingin mulai berbicara dalam bahasa Arab. Materi ditulis dengan huruf Arab berharakat, jadi akan lebih mudah bila kamu sudah bisa membaca huruf hijaiyah.' },
      { q: 'Materinya sampai level apa?', a: 'Demo saat ini berisi tiga wahdah tingkat A1: salam, perkenalan, dan angka. Kurikulum lanjutan sampai B2 masih dikerjakan.' },
      { q: 'Terjemahannya tersedia dalam bahasa apa?', a: 'Bahasa Indonesia dan Inggris. Kamu bisa menyalakan atau mematikan terjemahan kapan saja.' },
      { q: 'Apakah materinya sudah ditinjau pengajar?', a: 'Belum seluruhnya. Materi demo masih memerlukan tinjauan pengajar bahasa Arab sebelum kurikulum penuh dirilis.' },
    ],
  },
  cta: { title: 'Siap berlayar?', lead: 'Mulai dari salam pertama. Tanpa akun, tanpa biaya.', button: 'Mulai belajar' },
  login: {
    title: 'Masuk',
    body: 'Akun dan sinkronisasi antarperangkat sedang disiapkan. Sementara itu, progresmu tersimpan aman di perangkat ini.',
    button: 'Lanjut belajar tanpa akun',
  },
  about: {
    title: 'Tentang dan privasi',
    heading: 'Tentang Midad',
    intro: 'Midad adalah aplikasi belajar bahasa Arab melalui kosakata, percakapan, bacaan, latihan, dan kuis. Hudhud menemani perjalanan dari Nusantara menuju Oman. Demo saat ini mencakup tiga wahdah pertama; kelanjutan kurikulum masih dikembangkan.',
    privacyTitle: 'Privasi dan progres',
    privacy: [
      'Progres belajar disimpan di browser perangkatmu. Akun dan sinkronisasi antarperangkat belum tersedia. Gunakan ekspor dan impor di halaman Akun untuk mencadangkan atau memindahkan progres.',
      'Mode Demo menggunakan penyimpanan sesi tab yang terpisah dari profil asli. Menghapus data situs pada browser dapat menghapus progres lokal.',
      'Aplikasi meminta izin mikrofon ketika kamu memilih latihan ucapan. Pengenalan suara bergantung pada layanan browser dan dapat mengirim audio ke penyedia layanan browser untuk diproses. Kamu bisa menolak izin dan melewati latihan tersebut.',
      'Hosting dan layanan jaringan dapat memproses informasi permintaan, seperti alamat IP, untuk menyajikan dan mengamankan situs.',
    ],
    aiTitle: 'Penggunaan AI dan materi',
    ai: 'Audio pelajaran tersedia untuk latihan mendengarkan. Jika klip belum tersedia, aplikasi menggunakan suara perangkat jika didukung. Materi masih memerlukan tinjauan pengajar bahasa Arab.',
  },
};

type Dict = typeof id;

const en: Dict = {
  tagline: 'Learn Arabic, drop by drop.',
  skip: 'Skip to content',
  nav: { home: 'home', main: 'Main', try: 'Try it', faq: 'FAQ', features: 'Features', journey: 'Rihlah', mascots: 'Mascots', login: 'Sign in', start: 'Start learning', language: 'Choose language' },
  footer: { label: 'Explore Midad', about: 'About Midad', privacy: 'Privacy', ai: 'Use of AI', desc: 'A web app for learning Arabic from scratch, sailing with Hudhud from Indonesia to Oman.', learn: 'Learn', help: 'Help', info: 'About', licenses: 'Icon licenses', demo: 'Try demo mode', language: 'Site language', review: { title: 'What do you think of Midad?', placeholder: 'Write your feedback or suggestion…', options: [{ id: 'like', label: 'I like it', placeholder: 'What do you like most? (optional)' }, { id: 'idea', label: 'Suggestion', placeholder: 'What could we improve?' }, { id: 'bug', label: 'Problem', placeholder: 'Which page, and what happened?' }], send: 'Send feedback by email', note: 'The arrow button opens your email app with your feedback.', subject: 'Midad feedback', page: 'Page', thanks: 'Thank you! Your email app is open. Send the message from there.', again: 'Write another' } },
  hero: {
    eyebrow: 'A web app for learning Arabic from scratch',
    title: ['Listen, read, ', 'speak your Arabic', '.'],
    lead: 'Midad is a game-style Arabic learning app that runs right in your browser. You learn vocabulary, listen to conversations, and practise speaking with Hudhud, with English or Indonesian translations at every step. Start with the first three units of a voyage from the Indonesian archipelago to Oman.',
    try: 'Start learning free',
    demo: 'Try demo mode',
    chips: 'Tap a word to hear it',
    facts: [
      { icon: 'no-account', t: 'No account and no cost' },
      { icon: 'device', t: 'Progress saves automatically on this device' },
      { icon: 'offline', t: 'Saved lessons work offline' },
    ],
  },
  preview: {
    title: 'Get to know a word, then use it in conversation.',
    lead: 'Listen to an example, read its meaning, and repeat it in your own voice. Translations are there when you need them.',
    note: 'Screens from Unit 1 of the Midad app (shown with Indonesian translations).',
    shots: [
      { alt: 'A vocabulary card for “morning” with an illustration, its meaning, and a listen button', caption: 'Learn vocabulary', d: 'Each new word comes with a picture, voweled Arabic, its meaning, and a listen button.' },
      { alt: 'Greeting practice with an audio example and a microphone button to repeat the sentence', caption: 'Practise conversation', d: 'Listen to a dialogue line, then say it yourself with the help of the microphone.' },
    ],
  },
  features: {
    eyebrow: 'Why Midad',
    title: 'How is it different from other Arabic sites?',
    lead: 'Midad is built for beginners who want to get used to Arabic from day one.',
    demo: { show: 'Show translation', hide: 'Hide translation', listen: 'Listen to this line', note: 'Try the translation button, just like in the app.' },
    items: [
      { icon: 'book', t: 'Arabic first, with translations', d: 'Lessons and buttons appear in Arabic, with their meaning in English or Indonesian. You get used to reading Arabic from day one without getting lost.' },
      { icon: 'journey', t: 'Rihlah: learning as a journey', d: 'Every unit is a port. Pass the quiz to unlock the next route on the world map.' },
      { icon: 'repeat-badge', t: 'Review built from your mistakes', d: 'Wrong answers go into a review list, so you practise exactly where you are still weak.' },
      { icon: 'listen-badge', t: 'Listen and speak', d: 'Every word and dialogue line has audio, plus speaking practice with speech recognition when your device supports it.' },
      { icon: 'offline', t: 'Works without internet', d: 'Install it as an app. Your progress stays on your device and can be exported at any time.' },
    ],
  },
  journey: {
    eyebrow: 'Rihlah',
    title: '64 levels, four stages, one voyage',
    lead: 'The curriculum is aligned with levels A1 to B2. The current demo includes the first three units; the rest is in progress.',
    labels: { pick: 'Choose a leg', levels: 'Levels', ports: 'Ports', ride: 'Vessel', goal: 'What you can do by the end of this stage', vocab: 'words', available: 'Units 1–3 are ready in the demo', soon: 'In preparation', start: 'Start here' },
  },
  mascots: {
    eyebrow: 'Companions',
    title: 'Pick your companion, change its color',
    lead: 'Hudhud is with you from day one. Other companions unlock as you progress. Try choosing an animal and a color here.',
    color: 'Color', yours: 'Already yours', unlock: 'How to unlock',
    items: [
      { id: 'hudhud', name: 'Hoopoe', note: 'The guide bird who sails with you.', unlock: 'Available right away' },
      { id: 'camel', name: 'Camel', note: 'Calm, strong, built for long journeys.', unlock: 'Pass unit two' },
      { id: 'turtle', name: 'Turtle', note: 'Slow but sure to arrive.', unlock: 'Study 7 days in a row' },
      { id: 'cat', name: 'Cat', note: 'A relaxed study buddy.', unlock: 'Trade for 200 dates' },
      { id: 'oryx', name: 'Oryx', note: 'Nimble across the desert.', unlock: 'Reach Oman at level 17' },
    ],
    colors: { orange: 'Orange', teal: 'Turquoise', pink: 'Pink', sky: 'Sky blue', lavender: 'Violet', mint: 'Mint', ginger: 'Ginger', grey: 'Grey', black: 'Black', sand: 'Sandy', cream: 'Cream', brown: 'Brown', white: 'White', green: 'Green', sea: 'Blue', olive: 'Olive green', coral: 'Coral', rose: 'Light pink' },
  },
  rewards: {
    eyebrow: 'Stay motivated',
    title: 'Every bit of effort pays off',
    lead: 'Try the simulation below. In the app you collect these rewards by studying, then use them to unlock new companions and outfits.',
    sim: 'Simulation',
    reset: 'Reset simulation',
    actions: { study: 'Study today', quiz: 'Pass a unit quiz', chest: 'Open a treasure chest' },
    items: [
      { id: 'lantern', name: 'Lantern', unit: 'days', d: 'It lights up every day you study. Days in a row keep your lantern burning.' },
      { id: 'dates', name: 'Dates', unit: 'dates', d: 'Earned the first time you pass a unit quiz (30 dates, plus 20 for a score of 95 or more) and from treasure chests (10 dates).' },
      { id: 'star', name: 'Stars', unit: 'XP', d: 'Experience points. You get 30 XP the first time you pass each unit quiz.' },
    ],
    unlocks: { turtle: 'Seven days in a row: the turtle is unlocked!', cat: '200 dates collected: you can trade them for the cat.' },
  },
  lesson: {
    eyebrow: 'Try it now',
    title: 'One small lesson, right here',
    lead: 'This is how you learn in Midad: look, listen, then repeat. The words, pictures, and audio come from Unit 1 of the app.',
    steps: [
      { t: 'Look', d: 'Study the picture, the Arabic, and its meaning.' },
      { t: 'Listen', d: 'Play the audio. Use the slow version if you need it.' },
      { t: 'Repeat', d: 'Say the word in your own voice, then listen again to compare.' },
    ],
    pick: 'Choose a word', listen: 'Listen', slow: 'Play slowly', said: 'I said it', meaning: 'Meaning',
    quizTitle: 'Test yourself', quizPrompt: 'What does this word mean?', correct: 'Correct!', wrong: 'Not quite. The answer is', next: 'Next question', again: 'Retry the quiz',
    score: 'correct out of', done: 'You now know the first three words of Unit 1. Greetings, dialogues, and reading are waiting in the app.', cta: 'Continue in the app',
  },
  faq: {
    eyebrow: 'Questions',
    title: 'Frequently asked',
    items: [
      { q: 'Is Midad free?', a: 'Yes. The current demo is free to use, with no ads.' },
      { q: 'Do I need an account?', a: 'No. Open the app and start learning. Accounts and sync across devices are still being prepared.' },
      { q: 'Where is my progress stored?', a: 'In the browser on your device. Clearing browser data erases it, so save a backup from the profile page before switching devices.' },
      { q: 'Does it work offline?', a: 'Yes, once you have opened the app online. Install it as an app to open it easily. Speaking practice uses your browser’s speech recognition and may still need internet.' },
      { q: 'Who is Midad for?', a: 'Beginners who want to start speaking Arabic. Lessons are written in voweled Arabic script, so it helps if you can already read the Arabic letters.' },
      { q: 'What level does it cover?', a: 'The current demo has three A1 units: greetings, introductions, and numbers. The curriculum up to B2 is still in progress.' },
      { q: 'Which translation languages are available?', a: 'Indonesian and English. You can turn translations on or off at any time.' },
      { q: 'Have teachers reviewed the content?', a: 'Not fully yet. The demo content still needs review by Arabic teachers before the full curriculum is released.' },
    ],
  },
  cta: { title: 'Ready to set sail?', lead: 'Start with your first greeting. No account, no cost.', button: 'Start learning' },
  login: {
    title: 'Sign in',
    body: 'Accounts and sync across devices are on the way. Until then, your progress is kept safely on this device.',
    button: 'Keep learning without an account',
  },
  about: {
    title: 'About and privacy',
    heading: 'About Midad',
    intro: 'Midad is an app for learning Arabic through vocabulary, conversation, reading, practice, and quizzes. Hudhud accompanies you on a journey from the Indonesian archipelago to Oman. The current demo covers the first three units; the rest of the curriculum is still being developed.',
    privacyTitle: 'Privacy and progress',
    privacy: [
      'Your learning progress is stored in your device’s browser. Accounts and sync across devices are not available yet. Use export and import on the Account page to back up or move your progress.',
      'Demo mode uses tab session storage, separate from your real profile. Clearing site data in your browser can erase local progress.',
      'The app asks for microphone permission when you choose speaking practice. Speech recognition relies on your browser’s service and may send audio to the browser’s provider for processing. You can decline and skip that practice.',
      'Hosting and network services may process request information, such as IP addresses, to serve and secure the site.',
    ],
    aiTitle: 'Use of AI and content',
    ai: 'Lesson audio is available for listening practice. When a clip is not available yet, the app uses your device’s voice if supported. The content still needs review by Arabic teachers.',
  },
};

const ar: Dict = {
  tagline: 'تَعَلَّمِ الْعَرَبِيَّةَ قَطْرَةً قَطْرَةً.',
  skip: 'انتقل إلى المحتوى',
  nav: { home: 'الصفحة الرئيسية', main: 'التنقل الرئيسي', try: 'جرّب', faq: 'الأسئلة', features: 'المزايا', journey: 'الرحلة', mascots: 'الرفاق', login: 'الدخول', start: 'ابدأ التعلم', language: 'اختر اللغة' },
  footer: { label: 'استكشف مداد', about: 'عن مداد', privacy: 'الخصوصية', ai: 'استخدام الذكاء الاصطناعي', desc: 'تطبيق ويب لتعلم العربية للمبتدئين، في رحلة مع الهدهد من أرخبيل إندونيسيا إلى عُمان.', learn: 'تعلّم', help: 'مساعدة', info: 'عن الموقع', licenses: 'تراخيص الأيقونات', demo: 'جرّب وضع العرض', language: 'لغة الموقع', review: { title: 'ما رأيك في مداد؟', placeholder: 'اكتب رأيك أو اقتراحك…', options: [{ id: 'like', label: 'أعجبني', placeholder: 'ما الذي أعجبك أكثر؟ (اختياري)' }, { id: 'idea', label: 'لديّ اقتراح', placeholder: 'ما الذي يمكننا تحسينه؟' }, { id: 'bug', label: 'هناك مشكلة', placeholder: 'في أي صفحة، وماذا حدث؟' }], send: 'أرسل رأيك بالبريد الإلكتروني', note: 'يفتح زر السهم تطبيق البريد مع رسالتك.', subject: 'رأي في مداد', page: 'الصفحة', thanks: 'شكرًا لك! فُتح تطبيق البريد، فأرسل الرسالة من هناك.', again: 'اكتب رأيًا آخر' } },
  hero: {
    eyebrow: 'تطبيق ويب لتعلم العربية للمبتدئين',
    title: ['استمع، واقرأ، ', 'وتكلم بالعربية', '.'],
    lead: 'مداد تطبيق لتعلم اللغة العربية بأسلوب الألعاب، يعمل مباشرة في المتصفح. تتعلم المفردات، وتستمع إلى الحوارات، ثم تتدرب على النطق مع الهدهد، مع ترجمة إلى الإندونيسية أو الإنجليزية في كل خطوة. ابدأ بالوحدات الثلاث الأولى في رحلة بحرية من أرخبيل إندونيسيا إلى عُمان.',
    try: 'ابدأ التعلم مجانًا',
    demo: 'جرّب وضع العرض',
    chips: 'اضغط على كلمة لتسمعها',
    facts: [
      { icon: 'no-account', t: 'بلا حساب وبلا تكلفة' },
      { icon: 'device', t: 'يُحفظ تقدمك تلقائيًا على هذا الجهاز' },
      { icon: 'offline', t: 'الدروس المحفوظة تعمل دون اتصال' },
    ],
  },
  preview: {
    title: 'تعرّف على الكلمة، ثم استخدمها في الحوار.',
    lead: 'استمع إلى المثال، واقرأ معناه، ثم كرّره بصوتك. الترجمة متاحة عندما تحتاج إليها.',
    note: 'لقطات من الوحدة الأولى في تطبيق مداد.',
    shots: [
      { alt: 'بطاقة مفردة «صباح» مع رسم ومعنى وزر استماع', caption: 'تعرّف على المفردات', d: 'تظهر كل كلمة جديدة مع صورة وكتابة عربية مشكولة ومعنى وزر استماع.' },
      { alt: 'تدريب على التحية مع مثال صوتي وزر ميكروفون لتكرار الجملة', caption: 'تدرّب على الحوار', d: 'استمع إلى جملة من الحوار، ثم انطقها بنفسك بمساعدة الميكروفون.' },
    ],
  },
  features: {
    eyebrow: 'لماذا مداد',
    title: 'ما الذي يميزه عن مواقع تعلم العربية الأخرى؟',
    lead: 'صُمّم مداد للمبتدئين الذين يريدون أن يعتادوا العربية من اليوم الأول.',
    demo: { show: 'أظهر الترجمة', hide: 'أخفِ الترجمة', listen: 'استمع إلى هذه الجملة', note: 'جرّب زر الترجمة كما في التطبيق.' },
    items: [
      { icon: 'book', t: 'العربية أولًا، مع الترجمة', d: 'تظهر الدروس والأزرار بالعربية مع معناها بالإندونيسية أو الإنجليزية، فتعتاد قراءة العربية من اليوم الأول دون أن تضيع.' },
      { icon: 'journey', t: 'الرحلة: التعلم سفرٌ', d: 'كل وحدة ميناء. اجتز الاختبار لتفتح الطريق التالي على خريطة العالم.' },
      { icon: 'repeat-badge', t: 'مراجعة من أخطائك', d: 'تدخل الإجابات الخاطئة قائمة المراجعة، فتتدرب على المواضع التي ما زالت ضعيفة.' },
      { icon: 'listen-badge', t: 'استمع وتكلّم', d: 'لكل مفردة وجملة حوار صوتٌ مسموع، مع تدريب على الكلام بالتعرف على الصوت إذا كان جهازك يدعمه.' },
      { icon: 'offline', t: 'يعمل دون إنترنت', d: 'ثبّته كتطبيق. يبقى تقدمك على جهازك ويمكنك تصديره متى شئت.' },
    ],
  },
  journey: {
    eyebrow: 'الرحلة',
    title: '٦٤ مستوى، وأربع مراحل، ورحلة واحدة',
    lead: 'المنهج متوافق مع المستويات من A1 إلى B2. يضم العرض التجريبي الحالي الوحدات الثلاث الأولى، والباقي قيد الإعداد.',
    labels: { pick: 'اختر مرحلة من الرحلة', levels: 'المستويات', ports: 'الموانئ', ride: 'المركب', goal: 'ما تستطيع فعله في نهاية المرحلة', vocab: 'كلمة', available: 'الوحدات ١–٣ متاحة في العرض التجريبي', soon: 'قيد الإعداد', start: 'ابدأ من هنا' },
  },
  mascots: {
    eyebrow: 'الرفاق',
    title: 'اختر رفيقك وغيّر لونه',
    lead: 'يرافقك الهدهد من اليوم الأول، وتُفتح الرفاق الأخرى مع تقدمك. جرّب اختيار الحيوان ولونه هنا.',
    color: 'اللون', yours: 'لك من البداية', unlock: 'طريقة الفتح',
    items: [
      { id: 'hudhud', name: 'الهدهد', note: 'الطائر الدليل الذي يبحر معك.', unlock: 'متاح فورًا' },
      { id: 'camel', name: 'الجمل', note: 'هادئ وقوي، يصبر على السفر الطويل.', unlock: 'اجتياز الوحدة الثانية' },
      { id: 'turtle', name: 'السلحفاة', note: 'بطيئة لكنها تصل حتمًا.', unlock: 'التعلم سبعة أيام متتالية' },
      { id: 'cat', name: 'القطة', note: 'رفيقة دراسة هادئة.', unlock: 'مقابل ٢٠٠ تمرة' },
      { id: 'oryx', name: 'المها', note: 'رشيق في عبور الصحراء.', unlock: 'الوصول إلى عُمان في المستوى ١٧' },
    ],
    colors: { orange: 'برتقالي', teal: 'فيروزي', pink: 'وردي', sky: 'سماوي', lavender: 'بنفسجي', mint: 'نعناعي', ginger: 'أشقر', grey: 'رمادي', black: 'أسود', sand: 'رملي', cream: 'كريمي', brown: 'بني', white: 'أبيض', green: 'أخضر', sea: 'أزرق', olive: 'زيتوني', coral: 'مرجاني', rose: 'وردي فاتح' },
  },
  rewards: {
    eyebrow: 'حافظ على حماسك',
    title: 'لكل جهد مكافأة',
    lead: 'جرّب المحاكاة أدناه. في التطبيق تجمع هذه المكافآت بالتعلم، ثم تستخدمها لفتح رفاق وملابس جديدة.',
    sim: 'محاكاة',
    reset: 'أعد المحاكاة',
    actions: { study: 'تعلّم اليوم', quiz: 'اجتز اختبار وحدة', chest: 'افتح صندوق الكنز' },
    items: [
      { id: 'lantern', name: 'الفانوس', unit: 'يوم', d: 'يضيء في كل يوم تتعلم فيه، وتبقيه الأيام المتتالية مضيئًا.' },
      { id: 'dates', name: 'التمر', unit: 'تمرة', d: 'تحصل عليه عند اجتياز اختبار الوحدة أول مرة (٣٠ تمرة، و٢٠ إضافية لدرجة ٩٥ فأكثر) ومن صناديق الكنز (١٠ تمرات).' },
      { id: 'star', name: 'النجوم', unit: 'XP', d: 'نقاط الخبرة. تحصل على ٣٠ نقطة عند اجتياز كل اختبار وحدة أول مرة.' },
    ],
    unlocks: { turtle: 'سبعة أيام متتالية: فُتحت السلحفاة!', cat: 'جمعت ٢٠٠ تمرة: يمكنك مبادلتها بالقطة.' },
  },
  lesson: {
    eyebrow: 'جرّب الآن',
    title: 'درس صغير هنا مباشرة',
    lead: 'هكذا تتعلم في مداد: انظر، واستمع، ثم أعد. الكلمات والصور والأصوات مأخوذة من الوحدة الأولى في التطبيق.',
    steps: [
      { t: 'انظر', d: 'تأمّل الصورة والكلمة العربية ومعناها.' },
      { t: 'استمع', d: 'شغّل الصوت، واستخدم النسخة البطيئة عند الحاجة.' },
      { t: 'أعد', d: 'انطق الكلمة بصوتك، ثم استمع مرة أخرى لتقارن.' },
    ],
    pick: 'اختر كلمة', listen: 'استمع', slow: 'ببطء', said: 'نطقتُها', meaning: 'المعنى',
    quizTitle: 'اختبر نفسك', quizPrompt: 'ما معنى هذه الكلمة؟', correct: 'أحسنت!', wrong: 'ليس تمامًا. الجواب', next: 'السؤال التالي', again: 'أعد الاختبار',
    score: 'صحيحة من', done: 'تعرّفت الآن على أول ثلاث كلمات في الوحدة الأولى. التحيات والحوار والقراءة في انتظارك داخل التطبيق.', cta: 'تابع في التطبيق',
  },
  faq: {
    eyebrow: 'أسئلة',
    title: 'الأسئلة الشائعة',
    items: [
      { q: 'هل مداد مجاني؟', a: 'نعم. يمكن استخدام العرض التجريبي الحالي بلا تكلفة وبلا إعلانات.' },
      { q: 'هل أحتاج إلى إنشاء حساب؟', a: 'لا. افتح التطبيق وابدأ التعلم مباشرة. الحسابات والمزامنة بين الأجهزة قيد الإعداد.' },
      { q: 'أين يُحفظ تقدمي؟', a: 'في متصفح جهازك. يضيع التقدم إذا حذفت بيانات المتصفح، فاحفظ نسخة احتياطية من صفحة الملف الشخصي قبل تغيير الجهاز.' },
      { q: 'هل يعمل دون إنترنت؟', a: 'نعم، بعد فتح التطبيق مرة واحدة مع الاتصال. ثبّته كتطبيق ليسهل فتحه. التدريب على النطق يعتمد على خدمة المتصفح وقد يحتاج إلى الإنترنت.' },
      { q: 'لمن مداد؟', a: 'للمبتدئين الذين يريدون أن يبدؤوا الكلام بالعربية. الدروس مكتوبة بالحروف العربية المشكولة، فالأسهل أن تعرف قراءة الحروف.' },
      { q: 'إلى أي مستوى يصل المحتوى؟', a: 'يضم العرض الحالي ثلاث وحدات من المستوى A1: التحية والتعارف والأرقام. وما زال المنهج حتى B2 قيد الإعداد.' },
      { q: 'ما لغات الترجمة المتاحة؟', a: 'الإندونيسية والإنجليزية، ويمكنك إظهار الترجمة أو إخفاؤها متى شئت.' },
      { q: 'هل راجع المعلمون المحتوى؟', a: 'ليس بالكامل بعد. ما زال محتوى العرض يحتاج إلى مراجعة معلمي اللغة العربية قبل إصدار المنهج الكامل.' },
    ],
  },
  cta: { title: 'مستعد للإبحار؟', lead: 'ابدأ من التحية الأولى. بلا حساب، وبلا تكلفة.', button: 'ابدأ التعلم' },
  login: {
    title: 'الدخول',
    body: 'الحسابات والمزامنة بين الأجهزة قيد الإعداد. حتى ذلك الحين، يبقى تقدمك محفوظًا على هذا الجهاز.',
    button: 'تابع التعلم دون حساب',
  },
  about: {
    title: 'عن مداد والخصوصية',
    heading: 'عن مداد',
    intro: 'مداد تطبيق لتعلم اللغة العربية من خلال المفردات والحوار والقراءة والتدريبات والاختبارات. يرافقك الهدهد في رحلة من أرخبيل إندونيسيا إلى عُمان. يشمل العرض التجريبي الحالي الوحدات الثلاث الأولى، وما زال باقي المنهج قيد التطوير.',
    privacyTitle: 'الخصوصية والتقدم',
    privacy: [
      'يُحفظ تقدمك في متصفح جهازك. الحسابات والمزامنة بين الأجهزة غير متاحة بعد. استخدم التصدير والاستيراد في صفحة الحساب لنسخ تقدمك احتياطيًا أو نقله.',
      'يستخدم وضع العرض التجريبي تخزين جلسة التبويب، وهو منفصل عن ملفك الحقيقي. حذف بيانات الموقع من المتصفح قد يمحو التقدم المحلي.',
      'يطلب التطبيق إذن الميكروفون عندما تختار التدريب على النطق. يعتمد التعرف على الصوت على خدمة المتصفح، وقد يُرسل الصوت إلى مزوّد المتصفح لمعالجته. يمكنك رفض الإذن وتخطي ذلك التدريب.',
      'قد تعالج خدمات الاستضافة والشبكة معلومات الطلب، مثل عنوان IP، لتقديم الموقع وتأمينه.',
    ],
    aiTitle: 'استخدام الذكاء الاصطناعي والمحتوى',
    ai: 'يتوفر صوت الدروس للتدرب على الاستماع. وإذا لم يتوفر المقطع بعد، يستخدم التطبيق صوت الجهاز إن كان مدعومًا. وما زال المحتوى يحتاج إلى مراجعة معلمي اللغة العربية.',
  },
};

const DICTS: Record<Lang, Dict> = { id, en, ar };
export const t = (lang: Lang) => DICTS[lang];
