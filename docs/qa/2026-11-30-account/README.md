# Audit dan perbaikan halaman Akun — 30 November 2026

Halaman Akun memakai sistem visual Midad yang sudah ada. Perbaikan memusatkan tindakan utama, menghilangkan tumpang tindih, serta menjaga navigasi dan tindakan konfirmasi tetap terjangkau. Tidak ada perubahan aturan progres, hadiah, format cadangan, atau mekanisme audio.

## Lingkup yang diperiksa

- Rute `#/profile`, tampilan awal, statistik, balon maskot, progres, petunjuk, pengaturan, offline, serta cadangan dan reset.
- Viewport 320×568, 360×640, 384×725, dan 430×932; tema terang/gelap; terjemahan mati/Indonesia/Inggris.
- Teks 150%, angka statistik besar (365 hari dan 93 kata), keyboard, serta pemeriksaan axe.
- Ekspor, impor rusak/tidak sesuai/terlalu besar, batal/konfirmasi impor, batal/konfirmasi reset, dan persistensi pengaturan setelah reload; seluruh tindakan perubahan data menggunakan profil uji.
- Build produksi: reload offline, pembaruan yang menunggu tindakan pengguna setelah jendela startup, serta pendaftaran service worker yang ditolak.
- Pemeriksaan baca pada Motorola XT2575-1 yang terhubung USB, viewport 540×1075 CSS px. Halaman Akun tampil dan progres sebelum/sesudah pemeriksaan identik. Tidak melakukan impor atau reset di HP pengguna.

## Temuan dan hasil perbaikan

| Prioritas | Kelas | Bukti sebelum perbaikan | Dampak | Perbaikan |
|---|---|---|---|---|
| P1 | Quality defect | `.profile-hero .companion-status` diposisikan absolut sesudah hero; balon menutupi statistik pada keempat viewport. | Angka dan kontrol info tertutup saat maskot diketuk. | Balon mengikuti aliran isi di bawah maskot; statistik terdorong, tanpa ditimpa. |
| P1 | Quality defect | Tombol `.tile-info` absolut berada pada baris angka; area sentuh bertabrakan dengan angka di layar sempit. | Angka sukar dibaca dan sasaran sentuh bertumpuk. | Statistik menggunakan baris fleksibel yang bisa membungkus; tombol tetap 44×44, lingkaran visual 30 px, angka tidak bersinggungan termasuk saat teks besar. |
| P1 | Quality defect | Pada 320×568 dengan teks 150%, tombol reset berada pada y=719–843, di luar viewport 568 px. | Pengguna harus menggulir dialog untuk menemukan tindakan pembatalan/konfirmasi. | Teks dialog memiliki area gulir sendiri; header dan kedua tindakan tetap terlihat. Berlaku untuk reset dan impor saja. |
| P1 | Quality defect | Pemeriksaan HP fisik menunjukkan `.card-info` bertumpuk dengan judul bagian petunjuk. | Judul tertutup ikon informasi. | Ruang judul disediakan di samping area sentuh; ditambahkan pemeriksaan benturan teks terhadap tombol. |
| P2 | Quality defect | Dokumen Akun mencapai 2260 px pada 320×568; pengaturan berada sesudah bagian offline dan petunjuk, sementara navigasi tetap menutupi tepi layar. | Pengaturan yang sering dipakai terlalu jauh dan alur gulir berbeda dari layar utama lain. | Header/navigasi tetap terlihat; hanya area isi yang bergulir. Hero diringkas, pengaturan dipindah ke atas, petunjuk pemasangan browser masuk disclosure yang sudah ada. Dokumen kini setinggi viewport. |
| P2 | Slop pattern / informasi kedaluwarsa | Blok ulasan kosong menampilkan judul, angka 0, dan penjelasan; teks audio menyatakan rekaman masih disiapkan. | Informasi berulang menambah panjang halaman dan keterangan audio tidak sesuai aplikasi. | Ulasan muncul ketika ada antrean/sesi; keterangan audio menjelaskan rekaman sintetis dan suara perangkat sebagai cadangan. |

## Bukti visual

Semua gambar berikut memakai profil uji.

| Keadaan | Sebelum | Sesudah |
|---|---|---|
| Awal halaman 320×568 | [Tampilan awal](before-mobile.png) | [Pengaturan lebih mudah dijangkau](after-320.png) |
| Maskot diketuk | [Balon menutupi statistik](before-bubble.png) | [Balon mengikuti aliran isi](after-bubble.png) |
| Reset dengan teks 150% | [Tindakan di luar tampilan awal dialog](before-reset-large.png) | [Tindakan tetap terlihat](after-reset-large.png) |

Tambahan: [tampilan 384×725](after-384.png), [pengukuran halaman produksi](measurements.json).

Pada pengukuran 320×568, dokumen kini 568 px; area isi 418 px dan isi dapat digulir tanpa menggeser header/navigasi. Kontrol tema mulai terlihat pada y≈400. Seluruh pengaturan tetap tersedia, termasuk melalui gulir isi.

## Validasi

- `npm run typecheck`: lulus.
- `npm run check`: lulus.
- `npm run build`: lulus.
- Tes browser Akun + statistik/info + area sentuh: **44 lulus**, termasuk 24 kombinasi viewport/tema/terjemahan dan 4 kasus teks besar.
- Tes cadangan lama: **1 lulus**.
- Tes PWA terpilih: **3 lulus**, dijalankan terhadap build produksi.
- `npm test`: **107 lulus, 1 gagal**. Kegagalan ada di `app/src/domain/audioClips.test.ts:16`: aturan lama hanya menerima folder `w01`/`w02`, sedangkan `sfx/salah.mp3` sudah dilacak pada HEAD sebelum pekerjaan Akun. Klip dan tes itu tidak diubah oleh perbaikan ini.

Perintah browser menggunakan konfigurasi sementara pada checkout terpisah untuk port pengujian; konfigurasi sementara tersebut tidak masuk commit. Pemeriksaan PWA memakai `playwright.pwa.config.ts` yang sudah ada.

## Belum diverifikasi secara manual

- Dialog pemilih berkas asli Android dan proses pemasangan aplikasi melalui menu Chrome. Pengujian unggah/unduh browser serta pembatalan/konfirmasi menggunakan profil uji telah dilakukan.
- Tidak menghapus data pengguna, mengimpor cadangan ke HP pengguna, atau memicu pemasangan aplikasi pada HP.

Perbaikan paling berdampak: tombol batal dan konfirmasi tetap terlihat ketika teks dialog diperbesar.
