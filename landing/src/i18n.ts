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
  nav: { home: 'beranda', main: 'Utama', features: 'Fitur', journey: 'Rihlah', mascots: 'Maskot', login: 'Masuk', start: 'Mulai belajar', language: 'Pilih bahasa' },
  footer: { label: 'Jelajahi Midad', about: 'Tentang', privacy: 'Privasi', ai: 'Penggunaan AI' },
  hero: {
    eyebrow: 'Aplikasi web belajar bahasa Arab untuk pemula',
    title: ['Dengar, baca, ', 'ucapkan Arabmu', '.'],
    lead: 'Midad adalah aplikasi belajar bahasa Arab bergaya game, berjalan langsung di browser. Kamu belajar kosakata, mendengar percakapan, lalu melatih ucapan bersama Hudhud, dengan terjemahan bahasa Indonesia di setiap langkah. Mulai dari tiga wahdah pertama dalam pelayaran dari Nusantara menuju Oman.',
    try: 'Coba gratis',
    journey: 'Lihat perjalanannya',
    facts: ['✅ Langsung coba, tanpa login dan tanpa biaya', '💾 Progres tersimpan otomatis di browser perangkat ini', '📴 Pelajaran yang tersimpan bisa dipakai offline'],
    note: 'Progres hilang bila data browser dihapus. Kamu bisa mengekspornya dari halaman profil.',
  },
  preview: {
    title: 'Kenali kata, lalu gunakan dalam percakapan.',
    lead: 'Dengarkan contoh, baca artinya, dan ulangi dengan suaramu. Pilihan terjemahan membantu saat kamu membutuhkannya.',
    note: 'Tampilan dari Wahdah 1 di aplikasi Midad.',
    shots: [
      { alt: 'Kartu kosakata pagi dengan ilustrasi, arti, dan tombol dengarkan', caption: 'Kenali kosakata' },
      { alt: 'Latihan salam dengan contoh audio dan tombol mikrofon untuk mengulangi kalimat', caption: 'Latih percakapan' },
    ],
  },
  features: {
    eyebrow: 'Kenapa Midad',
    title: 'Apa bedanya dengan situs belajar Arab lain?',
    items: [
      { icon: '🇮🇩', t: 'Arab langsung, dengan terjemahan Indonesia', d: 'Materi dan tombol tampil dalam bahasa Arab, disertai arti bahasa Indonesia. Kamu terbiasa membaca Arab sejak awal tanpa tersesat.' },
      { icon: '🧭', t: 'Rihlah: belajar sebagai perjalanan', d: 'Setiap wahdah adalah pelabuhan. Selesaikan kuis untuk membuka rute berikutnya di peta dunia.' },
      { icon: '🔁', t: 'Pengulangan dari kesalahanmu', d: 'Jawaban yang salah masuk daftar ulang, jadi kamu berlatih tepat di bagian yang masih lemah.' },
      { icon: '🔊', t: 'Dengar dan ucapkan', d: 'Rekaman kosakata dan hiwar, serta latihan bicara dengan pengenalan suara bila perangkatmu mendukung.' },
      { icon: '📴', t: 'Tetap jalan tanpa internet', d: 'Pasang sebagai aplikasi. Progresmu tersimpan di perangkat dan bisa diekspor kapan saja.' },
    ],
  },
  journey: {
    eyebrow: 'Rihlah',
    title: '64 level, empat marhalah, satu pelayaran',
    lead: 'Kurikulum diselaraskan dengan tingkat A1 sampai B2. Versi demo saat ini memuat tiga wahdah pertama; sisanya dalam pengerjaan.',
    stops: [
      { n: 'A1', t: 'Pelabuhan awal', d: 'Salam, perkenalan, angka.' },
      { n: 'A2', t: 'Menyeberang laut', d: 'Kebutuhan sehari-hari.' },
      { n: 'B1', t: 'Menjelajah kota', d: 'Bercerita dan berpendapat.' },
      { n: 'B2', t: 'Tiba di Muscat', d: 'Membaca dan berdiskusi lebih lancar.' },
    ],
  },
  mascots: {
    eyebrow: 'Maskot',
    title: 'Pilih teman perjalananmu',
    items: [
      { id: 'hudhud', name: 'Hudhud', note: 'Burung pemandu yang berlayar bersamamu.' },
      { id: 'camel', name: 'Unta', note: 'Tenang, kuat, tahan perjalanan jauh.' },
      { id: 'oryx', name: 'Oryx', note: 'Lincah menyusuri gurun.' },
      { id: 'cat', name: 'Kucing', note: 'Teman belajar yang santai.' },
      { id: 'turtle', name: 'Penyu', note: 'Pelan tapi pasti sampai.' },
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
  nav: { home: 'home', main: 'Main', features: 'Features', journey: 'Rihlah', mascots: 'Mascots', login: 'Sign in', start: 'Start learning', language: 'Choose language' },
  footer: { label: 'Explore Midad', about: 'About', privacy: 'Privacy', ai: 'Use of AI' },
  hero: {
    eyebrow: 'A web app for learning Arabic from scratch',
    title: ['Listen, read, ', 'speak your Arabic', '.'],
    lead: 'Midad is a game-style Arabic learning app that runs right in your browser. You learn vocabulary, listen to conversations, and practise speaking with Hudhud, with English or Indonesian translations at every step. Start with the first three units of a voyage from the Indonesian archipelago to Oman.',
    try: 'Try it free',
    journey: 'See the journey',
    facts: ['✅ Try it right away, no sign-in and no cost', '💾 Progress is saved automatically in this browser', '📴 Saved lessons work offline'],
    note: 'Progress is lost if you clear your browser data. You can export it from the profile page.',
  },
  preview: {
    title: 'Get to know a word, then use it in conversation.',
    lead: 'Listen to an example, read its meaning, and repeat it in your own voice. Translations are there when you need them.',
    note: 'Screens from Unit 1 of the Midad app (shown with Indonesian translations).',
    shots: [
      { alt: 'A vocabulary card for “morning” with an illustration, its meaning, and a listen button', caption: 'Learn vocabulary' },
      { alt: 'Greeting practice with an audio example and a microphone button to repeat the sentence', caption: 'Practise conversation' },
    ],
  },
  features: {
    eyebrow: 'Why Midad',
    title: 'How is it different from other Arabic sites?',
    items: [
      { icon: '🌐', t: 'Arabic first, with translations', d: 'Lessons and buttons appear in Arabic, with their meaning in English or Indonesian. You get used to reading Arabic from day one without getting lost.' },
      { icon: '🧭', t: 'Rihlah: learning as a journey', d: 'Every unit is a port. Pass the quiz to unlock the next route on the world map.' },
      { icon: '🔁', t: 'Review built from your mistakes', d: 'Wrong answers go into a review list, so you practise exactly where you are still weak.' },
      { icon: '🔊', t: 'Listen and speak', d: 'Recorded vocabulary and dialogues, plus speaking practice with speech recognition when your device supports it.' },
      { icon: '📴', t: 'Works without internet', d: 'Install it as an app. Your progress stays on your device and can be exported at any time.' },
    ],
  },
  journey: {
    eyebrow: 'Rihlah',
    title: '64 levels, four stages, one voyage',
    lead: 'The curriculum is aligned with levels A1 to B2. The current demo includes the first three units; the rest is in progress.',
    stops: [
      { n: 'A1', t: 'First harbour', d: 'Greetings, introductions, numbers.' },
      { n: 'A2', t: 'Crossing the sea', d: 'Everyday needs.' },
      { n: 'B1', t: 'Exploring the city', d: 'Telling stories and giving opinions.' },
      { n: 'B2', t: 'Arriving in Muscat', d: 'Reading and discussing more fluently.' },
    ],
  },
  mascots: {
    eyebrow: 'Mascots',
    title: 'Choose your travel companion',
    items: [
      { id: 'hudhud', name: 'Hudhud', note: 'The hoopoe guide who sails with you.' },
      { id: 'camel', name: 'Camel', note: 'Calm, strong, built for long journeys.' },
      { id: 'oryx', name: 'Oryx', note: 'Nimble across the desert.' },
      { id: 'cat', name: 'Cat', note: 'A relaxed study buddy.' },
      { id: 'turtle', name: 'Turtle', note: 'Slow but sure to arrive.' },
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
  nav: { home: 'الصفحة الرئيسية', main: 'التنقل الرئيسي', features: 'المزايا', journey: 'الرحلة', mascots: 'الرفاق', login: 'الدخول', start: 'ابدأ التعلم', language: 'اختر اللغة' },
  footer: { label: 'استكشف مداد', about: 'عن مداد', privacy: 'الخصوصية', ai: 'استخدام الذكاء الاصطناعي' },
  hero: {
    eyebrow: 'تطبيق ويب لتعلم العربية للمبتدئين',
    title: ['استمع، واقرأ، ', 'وتكلم بالعربية', '.'],
    lead: 'مداد تطبيق لتعلم اللغة العربية بأسلوب الألعاب، يعمل مباشرة في المتصفح. تتعلم المفردات، وتستمع إلى الحوارات، ثم تتدرب على النطق مع الهدهد، مع ترجمة إلى الإندونيسية أو الإنجليزية في كل خطوة. ابدأ بالوحدات الثلاث الأولى في رحلة بحرية من أرخبيل إندونيسيا إلى عُمان.',
    try: 'جرّبه مجانًا',
    journey: 'شاهد الرحلة',
    facts: ['✅ جرّبه فورًا، بلا تسجيل دخول وبلا تكلفة', '💾 يُحفظ تقدمك تلقائيًا في متصفح هذا الجهاز', '📴 الدروس المحفوظة تعمل دون اتصال'],
    note: 'يضيع التقدم إذا حذفت بيانات المتصفح. يمكنك تصديره من صفحة الملف الشخصي.',
  },
  preview: {
    title: 'تعرّف على الكلمة، ثم استخدمها في الحوار.',
    lead: 'استمع إلى المثال، واقرأ معناه، ثم كرّره بصوتك. الترجمة متاحة عندما تحتاج إليها.',
    note: 'لقطات من الوحدة الأولى في تطبيق مداد.',
    shots: [
      { alt: 'بطاقة مفردة «صباح» مع رسم ومعنى وزر استماع', caption: 'تعرّف على المفردات' },
      { alt: 'تدريب على التحية مع مثال صوتي وزر ميكروفون لتكرار الجملة', caption: 'تدرّب على الحوار' },
    ],
  },
  features: {
    eyebrow: 'لماذا مداد',
    title: 'ما الذي يميزه عن مواقع تعلم العربية الأخرى؟',
    items: [
      { icon: '🌐', t: 'العربية أولًا، مع الترجمة', d: 'تظهر الدروس والأزرار بالعربية مع معناها بالإندونيسية أو الإنجليزية، فتعتاد قراءة العربية من اليوم الأول دون أن تضيع.' },
      { icon: '🧭', t: 'الرحلة: التعلم سفرٌ', d: 'كل وحدة ميناء. اجتز الاختبار لتفتح الطريق التالي على خريطة العالم.' },
      { icon: '🔁', t: 'مراجعة من أخطائك', d: 'تدخل الإجابات الخاطئة قائمة المراجعة، فتتدرب على المواضع التي ما زالت ضعيفة.' },
      { icon: '🔊', t: 'استمع وتكلّم', d: 'تسجيلات للمفردات والحوار، وتدريب على الكلام بالتعرف على الصوت إذا كان جهازك يدعمه.' },
      { icon: '📴', t: 'يعمل دون إنترنت', d: 'ثبّته كتطبيق. يبقى تقدمك على جهازك ويمكنك تصديره متى شئت.' },
    ],
  },
  journey: {
    eyebrow: 'الرحلة',
    title: '٦٤ مستوى، وأربع مراحل، ورحلة واحدة',
    lead: 'المنهج متوافق مع المستويات من A1 إلى B2. يضم العرض التجريبي الحالي الوحدات الثلاث الأولى، والباقي قيد الإعداد.',
    stops: [
      { n: 'A1', t: 'ميناء البداية', d: 'التحية والتعارف والأرقام.' },
      { n: 'A2', t: 'عبور البحر', d: 'الحاجات اليومية.' },
      { n: 'B1', t: 'استكشاف المدينة', d: 'الحكي وإبداء الرأي.' },
      { n: 'B2', t: 'الوصول إلى مسقط', d: 'القراءة والنقاش بطلاقة أكبر.' },
    ],
  },
  mascots: {
    eyebrow: 'الرفاق',
    title: 'اختر رفيق رحلتك',
    items: [
      { id: 'hudhud', name: 'الهدهد', note: 'الطائر الدليل الذي يبحر معك.' },
      { id: 'camel', name: 'الجمل', note: 'هادئ وقوي، يصبر على السفر الطويل.' },
      { id: 'oryx', name: 'المها', note: 'رشيق في عبور الصحراء.' },
      { id: 'cat', name: 'القطة', note: 'رفيقة دراسة هادئة.' },
      { id: 'turtle', name: 'السلحفاة', note: 'بطيئة لكنها تصل حتمًا.' },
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
