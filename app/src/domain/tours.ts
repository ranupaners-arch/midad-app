import type { Language } from './types';

/**
 * Isi tur penggunaan per halaman. Setiap tur tampil sekali, saat pengguna pertama kali membuka halamannya.
 * `target` merujuk atribut `data-tour` di elemen; langkah tanpa target tampil di tengah layar.
 * Teks memakai bahasa terjemahan pengguna (Indonesia/Inggris) agar pemula langsung paham.
 */
export type TourStep = { target?: string; title: Record<Language, string>; body: Record<Language, string> };

export const TOUR_IDS = ['home', 'unit', 'wardrobe', 'profile'] as const;
export type TourId = (typeof TOUR_IDS)[number];
export const isTourId = (value: string): value is TourId => (TOUR_IDS as readonly string[]).includes(value);

const step = (target: string | undefined, id: [string, string], en: [string, string]): TourStep =>
  ({ target, title: { id: id[0], en: en[0] }, body: { id: id[1], en: en[1] } });

export const TOURS: Record<TourId, TourStep[]> = {
  home: [
    step(undefined,
      ['Selamat datang di Midad!', 'Kita lihat sebentar cara memakai aplikasi ini. Cuma beberapa langkah, kurang dari satu menit.'],
      ['Welcome to Midad!', 'Let’s take a quick look at how this app works. Just a few steps, under a minute.']),
    step('start',
      ['Mulai belajar di sini', 'Ini wahdah (unit) pertamamu. Ketuk tombol ini untuk membuka daftar pelajarannya: kosakata, susun kalimat, percakapan, bacaan, lalu kuis.'],
      ['Start learning here', 'This is your first unit (wahdah). Tap this button to open its lessons: vocabulary, sentence building, dialogue, reading, then a quiz.']),
    step('translation',
      ['Tombol terjemahan', 'Tulisan di aplikasi memakai bahasa Arab. Nyalakan tombol ini agar artinya muncul di bawah teks Arab. Kamu bisa mematikannya kapan saja.'],
      ['Translation button', 'The app is written in Arabic. Turn this on to show the meaning under the Arabic text. You can turn it off any time.']),
    step('map',
      ['Peta perjalanan', 'Belajarmu adalah pelayaran dari Nusantara ke Oman. Setiap wahdah yang lulus membuka pelabuhan berikutnya di peta.'],
      ['Journey map', 'Your learning is a voyage from Indonesia to Oman. Each unit you pass opens the next port on the map.']),
    step('stats',
      ['Hadiah belajarmu', 'Lentera menyala bila kamu belajar hari ini, kurma didapat dari kuis, dan bintang adalah poin pengalaman. Ketuk ikonnya untuk penjelasan.'],
      ['Your rewards', 'The lantern lights up when you study today, dates come from quizzes, and stars are experience points. Tap an icon to learn more.']),
    step('nav-journey',
      ['Perjalananku', 'Ini halaman utamamu. Ketuk menu ini kapan saja untuk kembali ke daftar wahdah dan melanjutkan belajar.'],
      ['My journey', 'This is your home page. Tap this menu any time to return to your units and keep learning.']),
    step('nav-wardrobe',
      ['Teman belajarmu', 'Di sini kamu bisa mendandani Hudhud atau memilih teman lain dengan hadiah yang kamu kumpulkan.'],
      ['Your companion', 'Here you can dress up Hudhud or pick another companion with the rewards you collect.']),
    step('nav-profile',
      ['Profil dan pengaturan', 'Ganti bahasa terjemahan, simpan cadangan progres, atau buka tutorial ini lagi dari sini.'],
      ['Profile and settings', 'Change the translation language, back up your progress, or reopen this tutorial from here.']),
    step(undefined,
      ['Siap berlayar!', 'Progresmu tersimpan otomatis di perangkat ini. Mulailah dari wahdah pertama. Selamat belajar!'],
      ['Ready to sail!', 'Your progress is saved automatically on this device. Start with the first unit. Enjoy learning!']),
  ],
  unit: [
    step('unit-mastery',
      ['Penguasaan kosakata', 'Sebuah kata dianggap hafal setelah kamu menjawabnya benar tiga kali. Angka ini menunjukkan berapa kata di wahdah ini yang sudah kamu kuasai.'],
      ['Vocabulary mastery', 'A word counts as mastered after you answer it correctly three times. This shows how many words in this unit you have mastered.']),
    step('unit-start',
      ['Tombol belajar', 'Tidak tahu harus mulai dari mana? Tombol ini selalu membuka langkah berikutnya yang perlu kamu kerjakan.'],
      ['Learn button', 'Not sure where to begin? This button always opens the next step you need to do.']),
    step('unit-first-activity',
      ['Langkah-langkah pelajaran', 'Kerjakan langkah dari atas ke bawah. Langkah bergembok terbuka setelah langkah sebelumnya selesai. Langkah yang sudah selesai bisa diulang kapan saja.'],
      ['Lesson steps', 'Work through the steps from top to bottom. Locked steps open after you finish the one before. You can repeat finished steps any time.']),
    step('unit-chest',
      ['Peti harta', 'Selesaikan percakapan untuk membuka peti ini. Isinya kurma dan aksesori untuk teman belajarmu.'],
      ['Treasure chest', 'Finish the dialogue to open this chest. It holds dates and an accessory for your companion.']),
    step('unit-quiz',
      ['Kuis wahdah', 'Kuis adalah langkah terakhir. Selesaikan semua langkah dan kuasai 80% kosakata, lalu lulus kuis dengan nilai 80% untuk membuka wahdah berikutnya.'],
      ['Unit quiz', 'The quiz is the last step. Finish every step and master 80% of the vocabulary, then pass the quiz with 80% to open the next unit.']),
    step('unit-words',
      ['Daftar kosakata', 'Semua kosakata wahdah ini ada di sini, lengkap dengan arti dan audionya. Buka kapan saja untuk mengulang.'],
      ['Word list', 'All the words in this unit are here, with their meanings and audio. Open it any time to review.']),
  ],
  wardrobe: [
    step('wardrobe-stage',
      ['Pratinjau teman belajarmu', 'Setiap pilihan yang kamu coba langsung tampil di sini, sebelum disimpan.'],
      ['Companion preview', 'Every option you try shows up here right away, before you save it.']),
    step('wardrobe-animals',
      ['Pilih hewan', 'Hudhud sudah menjadi milikmu. Hewan bergembok terbuka dengan kurma atau pencapaian, misalnya Unta setelah lulus wahdah kedua.'],
      ['Choose an animal', 'Hudhud is already yours. Locked animals open with dates or achievements, such as the camel after passing unit two.']),
    step('wardrobe-tabs',
      ['Bagian yang bisa diubah', 'Pilih bagian yang ingin kamu ubah: warna, pola, mata, mulut, hidung, barang di tangan, kepala, leher, atau pakaian.'],
      ['Parts you can change', 'Pick the part you want to change: color, pattern, eyes, mouth, nose, hand item, head, neck, or outfit.']),
    step('wardrobe-options',
      ['Coba pilihannya', 'Ketuk sebuah pilihan untuk mencobanya. Angka dengan ikon kurma adalah harganya, dan ikon gembok berarti pilihan itu terbuka lewat kemajuan belajar.'],
      ['Try the options', 'Tap an option to try it on. A number with a date icon is its price, and a lock means it opens as you progress.']),
    step('wardrobe-dates',
      ['Kurma milikmu', 'Kurma adalah mata uang di Midad. Kamu mendapatkannya dari kuis dan peti harta.'],
      ['Your dates', 'Dates are Midad’s currency. You earn them from quizzes and treasure chests.']),
    step('wardrobe-save',
      ['Simpan tampilan', 'Tekan tombol ini agar teman belajarmu memakai tampilan baru. Bila ada barang berbayar, kurmamu baru dipotong saat menyimpan.'],
      ['Save the look', 'Press this button so your companion wears the new look. If it includes paid items, dates are only spent when you save.']),
  ],
  profile: [
    step('profile-stats',
      ['Ringkasan belajarmu', 'Jumlah hari belajar berturut-turut, kata yang sudah dikuasai, dan wahdah yang sudah selesai.'],
      ['Your learning summary', 'Your streak of study days, words mastered, and units completed.']),
    step('profile-settings',
      ['Pengaturan', 'Atur tema terang atau gelap, bahasa terjemahan (Indonesia atau Inggris), dan bunyi saat menjawab.'],
      ['Settings', 'Choose a light or dark theme, the translation language (Indonesian or English), and answer sounds.']),
    step('profile-hints',
      ['Tetes bantuan', 'Kamu mendapat tiga petunjuk gratis setiap hari untuk soal yang sulit. Tambahannya bisa dibeli dengan kurma.'],
      ['Help drops', 'You get three free hints every day for hard questions. You can buy more with dates.']),
    step('profile-data',
      ['Cadangan progres', 'Progresmu tersimpan di browser ini. Simpan cadangan sebelum berganti perangkat atau menghapus data browser.'],
      ['Progress backup', 'Your progress is saved in this browser. Save a backup before switching devices or clearing browser data.']),
    step('profile-tour',
      ['Lihat tutorial lagi', 'Lupa caranya? Ketuk tombol ini untuk melihat semua tutorial dari awal.'],
      ['View the tutorials again', 'Forgot how something works? Tap this to see all the tutorials again from the start.']),
  ],
};

export const TOUR_LABELS: Record<Language, { next: string; back: string; skip: string; done: string; of: string; dialog: string }> = {
  id: { next: 'Lanjut', back: 'Kembali', skip: 'Lewati', done: 'Selesai', of: 'dari', dialog: 'Tutorial penggunaan' },
  en: { next: 'Next', back: 'Back', skip: 'Skip', done: 'Done', of: 'of', dialog: 'How to use the app' },
};
