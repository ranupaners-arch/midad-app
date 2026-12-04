// Teks landing dalam tiga bahasa. Bahasa Inggris adalah bawaan di "/", bahasa lain di "/id/" dan "/ar/".
export const LANGS = ['en', 'id', 'ar'] as const;
export type Lang = (typeof LANGS)[number];
export const DEFAULT_LANG: Lang = 'en';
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
  const match = pathname.match(/^\/(id|ar)(\/.*)?$/);
  return match ? { lang: match[1] as Lang, path: match[2] || '/' } : { lang: DEFAULT_LANG, path: pathname };
}

const id = {
  tagline: 'Belajar bahasa Arab, tetes demi tetes.',
  skip: 'Lewati ke konten',
  // Teks untuk mesin pencari dan pratinjau tautan. Sumber faktanya sama dengan isi halaman; jangan menambah klaim yang tidak ada di situ.
  meta: {
    locale: 'id_ID',
    homeTitle: 'Midad · Belajar bahasa Arab untuk pemula, gratis di browser',
    home: 'Midad: aplikasi web gratis untuk belajar bahasa Arab dari nol. Pelajari kosakata, dengar percakapan, latih ucapan bersama Hudhud. Tanpa akun, bisa offline.',
    about: 'Cara Midad bekerja dan menangani datamu: progres tersimpan di browser, mikrofon hanya diminta untuk latihan ucapan, dan materi masih ditinjau pengajar.',
    ogAlt: 'Midad, belajar bahasa Arab tetes demi tetes, dengan maskot burung Hudhud',
  },
  nav: { home: 'beranda', main: 'Utama', try: 'Coba', faq: 'FAQ', features: 'Fitur', journey: 'Rihlah', mascots: 'Maskot', login: 'Masuk', start: 'Mulai belajar', language: 'Pilih bahasa', menu: 'Menu', close: 'Tutup menu' },
  footer: { label: 'Jelajahi Midad', about: 'Tentang Midad', privacy: 'Privasi', desc: 'Aplikasi web belajar bahasa Arab untuk pemula, berlayar bersama Hudhud dari Nusantara ke Oman.', learn: 'Belajar', help: 'Bantuan', info: 'Tentang', licenses: 'Lisensi ikon', language: 'Bahasa situs', review: { title: 'Bagaimana Midad menurutmu?', placeholder: 'Tulis ulasan atau saranmu…', options: [{ id: 'like', label: 'Suka', placeholder: 'Apa yang paling kamu suka? (boleh dikosongkan)' }, { id: 'idea', label: 'Ada saran', placeholder: 'Apa yang bisa kami perbaiki?' }, { id: 'bug', label: 'Ada masalah', placeholder: 'Di halaman apa, dan apa yang terjadi?' }], send: 'Kirim ulasan lewat email', subject: 'Ulasan Midad', thanks: 'Terima kasih! Aplikasi email sudah dibuka. Kirim pesannya dari sana.', again: 'Tulis ulasan lain' } },
  hero: {
    eyebrow: 'Aplikasi web belajar bahasa Arab untuk pemula',
    title: ['Dengar, baca, ', 'ucapkan Arabmu', '.'],
    lead: 'Belajar kosakata, dengar percakapan, dan latih ucapanmu bersama Hudhud, langsung di browser.',
    try: 'Mulai belajar gratis',
    chips: 'Ketuk kata di samping untuk mendengarnya',
    facts: [
      { icon: 'no-account', t: 'Gratis, tanpa akun' },
      { icon: 'device', t: 'Progres tersimpan di perangkatmu' },
      { icon: 'offline', t: 'Bisa dipakai offline' },
    ],
  },
  preview: {
    label: 'Tampilan aplikasi',
    note: 'Tampilan dari Wahdah 1.',
    shots: [
      { alt: 'Kartu kosakata pagi dengan ilustrasi, arti, dan tombol dengarkan', caption: 'Kenali kosakata' },
      { alt: 'Latihan salam dengan contoh audio dan tombol mikrofon untuk mengulangi kalimat', caption: 'Latih percakapan' },
    ],
  },
  features: {
    eyebrow: 'Kenapa Midad',
    title: 'Terbiasa dengan Arab sejak hari pertama',
    demo: { show: 'Tampilkan terjemahan', hide: 'Sembunyikan terjemahan', listen: 'Dengar kalimat ini', note: 'Coba tombol terjemahan.' },
    items: [
      { icon: 'book', t: 'Arab langsung, terjemahan bila perlu', d: 'Materi dan tombol berbahasa Arab; nyalakan terjemahan saat kamu butuh.' },
      { icon: 'repeat-badge', t: 'Ulang dari kesalahanmu', d: 'Jawaban yang salah masuk daftar ulang.' },
      { icon: 'offline', t: 'Jalan tanpa internet', d: 'Pasang sebagai aplikasi, progres tetap di perangkatmu.' },
    ],
  },
  journey: {
    eyebrow: 'Rihlah',
    title: '64 level, empat marhalah, satu pelayaran',
    lead: 'Dari A1 sampai B2. Tiga wahdah pertama sudah bisa dicoba.',
    labels: { pick: 'Pilih etape', levels: 'Level', ports: 'Pelabuhan', ride: 'Kendaraan', goal: 'Yang bisa kamu lakukan di akhir marhalah', vocab: 'kosakata', available: 'Wahdah 1 sampai 3 sudah bisa dicoba di demo', to: 'sampai', soon: 'Sedang disiapkan', start: 'Mulai dari sini' },
  },
  mascots: {
    eyebrow: 'Teman belajar',
    title: 'Pilih temanmu, ubah warnanya',
    lead: 'Hudhud menemanimu sejak awal. Teman lain terbuka seiring kemajuanmu.',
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
    lead: 'Kumpulkan hadiah dengan belajar, lalu tukar dengan teman dan pakaian baru.',
    sim: 'Simulasi',
    reset: 'Ulangi simulasi',
    actions: { study: 'Belajar hari ini', quiz: 'Lulus kuis wahdah', chest: 'Buka peti harta' },
    items: [
      { id: 'lantern', name: 'Lentera', unit: 'hari', d: 'Menyala setiap hari kamu belajar.' },
      { id: 'dates', name: 'Kurma', unit: 'kurma', d: 'Dari kuis dan peti harta.' },
      { id: 'star', name: 'Bintang', unit: 'XP', d: 'Poin pengalaman dari kuis.' },
    ],
    unlocks: { turtle: 'Tujuh hari berturut-turut: Penyu terbuka!', cat: '200 kurma terkumpul: kamu bisa menukarnya dengan Kucing.' },
  },
  lesson: {
    eyebrow: 'Coba sekarang',
    title: 'Satu pelajaran kecil, langsung di sini',
    lead: 'Tiga kata pertama dari Wahdah 1.',
    steps: [
      { t: 'Lihat', d: 'Gambar, tulisan Arab, dan artinya.' },
      { t: 'Dengar', d: 'Putar audionya, bisa pelan.' },
      { t: 'Ulangi', d: 'Ucapkan dengan suaramu.' },
    ],
    pick: 'Pilih kata', listen: 'Dengar', slow: 'Putar pelan', said: 'Sudah saya ucapkan', meaning: 'Artinya',
    quizTitle: 'Uji dirimu', quizPrompt: 'Apa arti kata ini?', correct: 'Benar!', wrong: 'Belum tepat. Jawabannya', next: 'Soal berikutnya', again: 'Ulangi kuis',
    score: 'benar dari', done: 'Tiga kata pertama sudah kamu kenal. Salam dan percakapan menunggu di aplikasi.', cta: 'Lanjutkan di aplikasi',
  },
  faq: {
    eyebrow: 'Pertanyaan',
    title: 'Yang sering ditanyakan',
    items: [
      { q: 'Apakah Midad gratis?', a: 'Ya, tanpa iklan dan tanpa perlu membuat akun.' },
      { q: 'Di mana progres saya disimpan?', a: 'Di browser perangkatmu. Simpan cadangan dari halaman Akun sebelum ganti perangkat.' },
      { q: 'Midad cocok untuk siapa?', a: 'Pemula yang sudah bisa membaca huruf hijaiyah dan ingin mulai berbicara bahasa Arab.' },
      { q: 'Materinya sampai level apa?', a: 'Saat ini tiga wahdah A1: salam, perkenalan, dan angka. Lanjutan sampai B2 sedang disiapkan.' },
      { q: 'Apakah materinya sudah ditinjau pengajar?', a: 'Belum seluruhnya. Materi demo masih ditinjau pengajar bahasa Arab.' },
    ],
  },
  cta: { title: 'Siap berlayar?', lead: 'Mulai dari salam pertama.', button: 'Mulai belajar' },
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
    materialTitle: 'Audio dan materi',
    material: 'Audio pelajaran tersedia untuk latihan mendengarkan. Jika klip belum tersedia, aplikasi menggunakan suara perangkat jika didukung. Materi masih memerlukan tinjauan pengajar bahasa Arab.',
  },
};

type Dict = typeof id;

const en: Dict = {
  tagline: 'Learn Arabic, drop by drop.',
  skip: 'Skip to content',
  meta: {
    locale: 'en_US',
    homeTitle: 'Midad · Learn Arabic from scratch, free in your browser',
    home: 'Midad is a free web app for learning Arabic from scratch. Learn words, hear conversations and practise speaking with Hudhud. No account, works offline.',
    about: 'How Midad works and handles your data: progress stays in your browser, the mic is requested only for speaking practice, and content is still under review.',
    ogAlt: 'Midad, learn Arabic drop by drop, with Hudhud the hoopoe mascot',
  },
  nav: { home: 'home', main: 'Main', try: 'Try it', faq: 'FAQ', features: 'Features', journey: 'Rihlah', mascots: 'Mascots', login: 'Sign in', start: 'Start learning', language: 'Choose language', menu: 'Menu', close: 'Close menu' },
  footer: { label: 'Explore Midad', about: 'About Midad', privacy: 'Privacy', desc: 'A web app for learning Arabic from scratch, sailing with Hudhud from Indonesia to Oman.', learn: 'Learn', help: 'Help', info: 'About', licenses: 'Icon licenses', language: 'Site language', review: { title: 'What do you think of Midad?', placeholder: 'Write your feedback or suggestion…', options: [{ id: 'like', label: 'I like it', placeholder: 'What do you like most? (optional)' }, { id: 'idea', label: 'Suggestion', placeholder: 'What could we improve?' }, { id: 'bug', label: 'Problem', placeholder: 'Which page, and what happened?' }], send: 'Send feedback by email', subject: 'Midad feedback', thanks: 'Thank you! Your email app is open. Send the message from there.', again: 'Write another' } },
  hero: {
    eyebrow: 'A web app for learning Arabic from scratch',
    title: ['Listen, read, ', 'speak your Arabic', '.'],
    lead: 'Learn words, hear conversations and practise speaking with Hudhud, right in your browser.',
    try: 'Start learning free',
    chips: 'Tap a word to hear it',
    facts: [
      { icon: 'no-account', t: 'Free, no account' },
      { icon: 'device', t: 'Progress stays on your device' },
      { icon: 'offline', t: 'Works offline' },
    ],
  },
  preview: {
    label: 'App screens',
    note: 'Screens from Unit 1, with Indonesian translations.',
    shots: [
      { alt: 'A vocabulary card for “morning” with an illustration, its meaning, and a listen button', caption: 'Learn vocabulary' },
      { alt: 'Greeting practice with an audio example and a microphone button to repeat the sentence', caption: 'Practise conversation' },
    ],
  },
  features: {
    eyebrow: 'Why Midad',
    title: 'At home in Arabic from day one',
    demo: { show: 'Show translation', hide: 'Hide translation', listen: 'Listen to this line', note: 'Try the translation button.' },
    items: [
      { icon: 'book', t: 'Arabic first, translation when you need it', d: 'Lessons and buttons are in Arabic; turn translations on whenever you need them.' },
      { icon: 'repeat-badge', t: 'Review your mistakes', d: 'Wrong answers go into a review list.' },
      { icon: 'offline', t: 'Works without internet', d: 'Install it as an app; your progress stays on your device.' },
    ],
  },
  journey: {
    eyebrow: 'Rihlah',
    title: '64 levels, four stages, one voyage',
    lead: 'From A1 to B2. The first three units are ready to try.',
    labels: { pick: 'Choose a leg', levels: 'Levels', ports: 'Ports', ride: 'Vessel', goal: 'What you can do by the end of this stage', vocab: 'words', available: 'Units 1 to 3 are ready in the demo', to: 'to', soon: 'In preparation', start: 'Start here' },
  },
  mascots: {
    eyebrow: 'Companions',
    title: 'Pick your companion, change its color',
    lead: 'Hudhud is with you from the start. Other companions unlock as you progress.',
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
    lead: 'Earn rewards by studying, then trade them for new companions and outfits.',
    sim: 'Simulation',
    reset: 'Reset simulation',
    actions: { study: 'Study today', quiz: 'Pass a unit quiz', chest: 'Open a treasure chest' },
    items: [
      { id: 'lantern', name: 'Lantern', unit: 'days', d: 'Lights up every day you study.' },
      { id: 'dates', name: 'Dates', unit: 'dates', d: 'From quizzes and treasure chests.' },
      { id: 'star', name: 'Stars', unit: 'XP', d: 'Experience points from quizzes.' },
    ],
    unlocks: { turtle: 'Seven days in a row: the turtle is unlocked!', cat: '200 dates collected: you can trade them for the cat.' },
  },
  lesson: {
    eyebrow: 'Try it now',
    title: 'One small lesson, right here',
    lead: 'The first three words of Unit 1.',
    steps: [
      { t: 'Look', d: 'The picture, the Arabic and its meaning.' },
      { t: 'Listen', d: 'Play the audio, slowly if you like.' },
      { t: 'Repeat', d: 'Say it in your own voice.' },
    ],
    pick: 'Choose a word', listen: 'Listen', slow: 'Play slowly', said: 'I said it', meaning: 'Meaning',
    quizTitle: 'Test yourself', quizPrompt: 'What does this word mean?', correct: 'Correct!', wrong: 'Not quite. The answer is', next: 'Next question', again: 'Retry the quiz',
    score: 'correct out of', done: 'You know the first three words. Greetings and dialogues are waiting in the app.', cta: 'Continue in the app',
  },
  faq: {
    eyebrow: 'Questions',
    title: 'Frequently asked',
    items: [
      { q: 'Is Midad free?', a: 'Yes, with no ads and no account needed.' },
      { q: 'Where is my progress stored?', a: 'In your device’s browser. Save a backup from the Account page before switching devices.' },
      { q: 'Who is Midad for?', a: 'Beginners who can read the Arabic letters and want to start speaking Arabic.' },
      { q: 'What level does it cover?', a: 'For now, three A1 units: greetings, introductions and numbers. Levels up to B2 are on the way.' },
      { q: 'Have teachers reviewed the content?', a: 'Not fully yet. The demo content is still being reviewed by Arabic teachers.' },
    ],
  },
  cta: { title: 'Ready to set sail?', lead: 'Start with your first greeting.', button: 'Start learning' },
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
    materialTitle: 'Audio and content',
    material: 'Lesson audio is available for listening practice. When a clip is not available yet, the app uses your device’s voice if supported. The content still needs review by Arabic teachers.',
  },
};

const ar: Dict = {
  tagline: 'تَعَلَّمِ الْعَرَبِيَّةَ قَطْرَةً قَطْرَةً.',
  skip: 'انتقل إلى المحتوى',
  meta: {
    locale: 'ar_AR',
    homeTitle: 'Midad · تعلّم العربية للمبتدئين مجانًا في المتصفح',
    home: 'مداد تطبيق ويب مجاني لتعلم العربية للمبتدئين. تعلّم المفردات، واستمع إلى الحوارات، وتدرّب على النطق مع الهدهد. بلا حساب ويعمل دون اتصال.',
    about: 'كيف يعمل مداد وماذا يحدث لبياناتك: يُحفظ تقدمك في المتصفح، ولا يُطلب الميكروفون إلا عند التدريب على النطق، وما زال المحتوى يحتاج إلى مراجعة معلمي اللغة العربية.',
    ogAlt: 'مداد، تعلّم العربية قطرة قطرة، مع الهدهد',
  },
  nav: { home: 'الصفحة الرئيسية', main: 'التنقل الرئيسي', try: 'جرّب', faq: 'الأسئلة', features: 'المزايا', journey: 'الرحلة', mascots: 'الرفاق', login: 'الدخول', start: 'ابدأ التعلم', language: 'اختر اللغة', menu: 'القائمة', close: 'أغلق القائمة' },
  footer: { label: 'استكشف مداد', about: 'عن مداد', privacy: 'الخصوصية', desc: 'تطبيق ويب لتعلم العربية للمبتدئين، في رحلة مع الهدهد من أرخبيل إندونيسيا إلى عُمان.', learn: 'تعلّم', help: 'مساعدة', info: 'عن الموقع', licenses: 'تراخيص الأيقونات', language: 'لغة الموقع', review: { title: 'ما رأيك في مداد؟', placeholder: 'اكتب رأيك أو اقتراحك…', options: [{ id: 'like', label: 'أعجبني', placeholder: 'ما الذي أعجبك أكثر؟ (اختياري)' }, { id: 'idea', label: 'لديّ اقتراح', placeholder: 'ما الذي يمكننا تحسينه؟' }, { id: 'bug', label: 'هناك مشكلة', placeholder: 'في أي صفحة، وماذا حدث؟' }], send: 'أرسل رأيك بالبريد الإلكتروني', subject: 'رأي في مداد', thanks: 'شكرًا لك! فُتح تطبيق البريد، فأرسل الرسالة من هناك.', again: 'اكتب رأيًا آخر' } },
  hero: {
    eyebrow: 'تطبيق ويب لتعلم العربية للمبتدئين',
    title: ['استمع، واقرأ، ', 'وتكلم بالعربية', '.'],
    lead: 'تتعلم المفردات، وتستمع إلى الحوارات، ثم تتدرب على النطق مع الهدهد، مباشرة في المتصفح.',
    try: 'ابدأ التعلم مجانًا',
    chips: 'اضغط على كلمة لتسمعها',
    facts: [
      { icon: 'no-account', t: 'بلا حساب وبلا تكلفة' },
      { icon: 'device', t: 'يُحفظ تقدمك على جهازك' },
      { icon: 'offline', t: 'يعمل دون اتصال' },
    ],
  },
  preview: {
    label: 'لقطات من التطبيق',
    note: 'لقطات من الوحدة الأولى.',
    shots: [
      { alt: 'بطاقة مفردة «صباح» مع رسم ومعنى وزر استماع', caption: 'تعرّف على المفردات' },
      { alt: 'تدريب على التحية مع مثال صوتي وزر ميكروفون لتكرار الجملة', caption: 'تدرّب على الحوار' },
    ],
  },
  features: {
    eyebrow: 'لماذا مداد',
    title: 'اعتد العربية من اليوم الأول',
    demo: { show: 'أظهر الترجمة', hide: 'أخفِ الترجمة', listen: 'استمع إلى هذه الجملة', note: 'جرّب زر الترجمة.' },
    items: [
      { icon: 'book', t: 'العربية أولًا، مع الترجمة', d: 'تظهر الدروس والأزرار بالعربية، والترجمة متاحة عندما تحتاج إليها.' },
      { icon: 'repeat-badge', t: 'مراجعة من أخطائك', d: 'تدخل الإجابات الخاطئة قائمة المراجعة.' },
      { icon: 'offline', t: 'يعمل دون إنترنت', d: 'ثبّته كتطبيق، ويبقى تقدمك على جهازك.' },
    ],
  },
  journey: {
    eyebrow: 'الرحلة',
    title: '٦٤ مستوى، وأربع مراحل، ورحلة واحدة',
    lead: 'من A1 إلى B2. الوحدات الثلاث الأولى متاحة الآن.',
    labels: { pick: 'اختر مرحلة من الرحلة', levels: 'المستويات', ports: 'الموانئ', ride: 'المركب', goal: 'ما تستطيع فعله في نهاية المرحلة', vocab: 'كلمة', available: 'الوحدات من ١ إلى ٣ متاحة في العرض التجريبي', to: 'إلى', soon: 'قيد الإعداد', start: 'ابدأ من هنا' },
  },
  mascots: {
    eyebrow: 'الرفاق',
    title: 'اختر رفيقك وغيّر لونه',
    lead: 'يرافقك الهدهد من اليوم الأول، وتُفتح الرفاق الأخرى مع تقدمك.',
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
    lead: 'تجمع المكافآت بالتعلم، ثم تستخدمها لفتح رفاق وملابس جديدة.',
    sim: 'محاكاة',
    reset: 'أعد المحاكاة',
    actions: { study: 'تعلّم اليوم', quiz: 'اجتز اختبار وحدة', chest: 'افتح صندوق الكنز' },
    items: [
      { id: 'lantern', name: 'الفانوس', unit: 'يوم', d: 'يضيء في كل يوم تتعلم فيه.' },
      { id: 'dates', name: 'التمر', unit: 'تمرة', d: 'من الاختبارات وصناديق الكنز.' },
      { id: 'star', name: 'النجوم', unit: 'XP', d: 'نقاط الخبرة من الاختبارات.' },
    ],
    unlocks: { turtle: 'سبعة أيام متتالية: فُتحت السلحفاة!', cat: 'جمعت ٢٠٠ تمرة: يمكنك مبادلتها بالقطة.' },
  },
  lesson: {
    eyebrow: 'جرّب الآن',
    title: 'درس صغير هنا مباشرة',
    lead: 'أول ثلاث كلمات في الوحدة الأولى.',
    steps: [
      { t: 'انظر', d: 'الصورة والكلمة العربية ومعناها.' },
      { t: 'استمع', d: 'شغّل الصوت، ببطء عند الحاجة.' },
      { t: 'أعد', d: 'انطق الكلمة بصوتك.' },
    ],
    pick: 'اختر كلمة', listen: 'استمع', slow: 'ببطء', said: 'نطقتُها', meaning: 'المعنى',
    quizTitle: 'اختبر نفسك', quizPrompt: 'ما معنى هذه الكلمة؟', correct: 'أحسنت!', wrong: 'ليس تمامًا. الجواب', next: 'السؤال التالي', again: 'أعد الاختبار',
    score: 'صحيحة من', done: 'تعرّفت على أول ثلاث كلمات. التحيات والحوار في انتظارك داخل التطبيق.', cta: 'تابع في التطبيق',
  },
  faq: {
    eyebrow: 'أسئلة',
    title: 'الأسئلة الشائعة',
    items: [
      { q: 'هل مداد مجاني؟', a: 'نعم، بلا إعلانات وبلا حساب.' },
      { q: 'أين يُحفظ تقدمي؟', a: 'في متصفح جهازك. احفظ نسخة احتياطية من صفحة الحساب قبل تغيير الجهاز.' },
      { q: 'لمن مداد؟', a: 'للمبتدئين الذين يعرفون قراءة الحروف العربية ويريدون أن يبدؤوا الكلام بالعربية.' },
      { q: 'إلى أي مستوى يصل المحتوى؟', a: 'حاليًا ثلاث وحدات من المستوى A1: التحية والتعارف والأرقام. وما زال المنهج حتى B2 قيد الإعداد.' },
      { q: 'هل راجع المعلمون المحتوى؟', a: 'ليس بالكامل بعد. ما زال محتوى العرض يحتاج إلى مراجعة معلمي اللغة العربية.' },
    ],
  },
  cta: { title: 'مستعد للإبحار؟', lead: 'ابدأ من التحية الأولى.', button: 'ابدأ التعلم' },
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
    materialTitle: 'الصوت والمحتوى',
    material: 'يتوفر صوت الدروس للتدرب على الاستماع. وإذا لم يتوفر المقطع بعد، يستخدم التطبيق صوت الجهاز إن كان مدعومًا. وما زال المحتوى يحتاج إلى مراجعة معلمي اللغة العربية.',
  },
};

const DICTS: Record<Lang, Dict> = { id, en, ar };
export const t = (lang: Lang) => DICTS[lang];
