# Midad untuk Android (Flutter)

Dokumen utama pengembangan aplikasi mobile Midad: rencana build aplikasi Android (APK) dengan Flutter, tahap pengerjaan, aturan kerapian, dan cara menjalankan.

Tulis ulang aplikasi Midad dengan Flutter (Dart). Aplikasi web di `app/` (React) tetap dipakai dan dirapikan mengikuti hasil Flutter. Keduanya memakai materi dan design system yang sama.

## Menjalankan

```bash
node scripts/sync-mobile.mjs   # dari akar repo: buat tokens.g.dart dan salin materi ke mobile/assets/content
cd mobile
flutter pub get
flutter run -d chrome          # di browser
flutter run                    # di HP Android yang tersambung (USB debugging atau wireless debugging)
flutter run -d linux           # sebagai aplikasi desktop
```

Jalankan ulang `sync-mobile.mjs` setiap kali `design-system/tokens.json`, JSON di `app/src/domain/`, `app/src/i18n/ui.json`, atau aset audio, gambar, dan ikon di `app/src/assets/` berubah. Kalau skrip melaporkan subfolder aset baru, tambahkan ke `flutter.assets` di `pubspec.yaml`.

Untuk memasang APK tanpa hot reload:

```bash
flutter build apk --debug
adb install build/app/outputs/flutter-apk/app-debug.apk
```

Profil versi browser dan versi HP tersimpan terpisah, karena masing-masing punya penyimpanan sendiri.

## Struktur

| Lokasi | Isi |
|---|---|
| `lib/theme/tokens.g.dart` | Warna terang/gelap, jarak, radius, ukuran, tepi 3D, dan skala tipografi (`MidadType`) dari `design-system/tokens.json`. Dibuat otomatis, jangan diedit. |
| `lib/theme/theme.dart` | Tema terang/gelap/sistem dan font (Readex Pro, Noto Naskh Arabic, Nunito). |
| `lib/domain/` | Materi dan bank soal (`content.dart`, dibaca dari `assets/content/lessons.json` yang dihitung oleh `app/src/domain/content.ts`), profil (`profile.dart`), dan aturan progres (`progress.dart`, setara `progress.ts` dan `reviews.ts`). Bentuk JSON profil sama dengan versi web. Maskot (`mascot.dart`) menyusun lapisan SVG dari `assets/content/mascot.json`, yang diekspor `sync-mobile.mjs` dari `mascot.js` dan `vehicles.js`. |
| `lib/data/profile_store.dart` | Penyimpanan profil di perangkat (kunci `midad.profile.v1`). |
| `lib/app_router.dart` | Rute `go_router` dengan path yang sama seperti `App.tsx`. |
| `lib/ui/` | Komponen bersama: kerangka aplikasi (`app_shell.dart`), `MidadCard` (`surface.dart`), `MidadButton` dengan tepi 3D, `ProgressBar`, `showMidadDialog`, tata letak halaman (`page.dart`: `MidadPage`, `BackLink`, `SectionHeading`, `UiLine`, `Disclosure`), `Bilingual`, `UiText`, `MidadIcon`, `HudhudMark`, `QuestionView` (isi soal untuk pelajaran dan ulangan), audio (`lesson_audio.dart`), pengenalan suara (`speech_input.dart`), maskot dan kendaraan (`mascot_view.dart`), teman belajar yang bereaksi (`companion.dart`), info item, dan animasi naik level. Pengaturan (`settings.dart`) dan tur (`tour.dart`: `TourRequest`, `TourTarget`, `TourHost`). Kontrol buatan sendiri memakai `Tappable` (`tappable.dart`): bisa ditekan pembaca layar, difokuskan keyboard, dan bercincin fokus. |
| `lib/screens/` | Satu berkas per halaman. |
| `assets/fonts/` | Font variabel dari Google Fonts beserta lisensi OFL-nya. |
| `assets/content/` | Salinan materi, teks UI, audio, gambar kosakata, emoji, dan ikon dari `app/` dan `design-system/`. Tidak di-commit. |

## Aturan kerapian

Supaya kode Flutter tetap rapi dan tidak berakhir seperti CSS web yang saling menimpa:

1. **Nilai hanya dari token.** Warna, jarak, radius, dan ukuran teks selalu dari `tokens.g.dart` dan tema (`context.tokens`, `Space`, `Radii`, `Sizes`, `MidadType`). Tidak ada angka atau warna yang ditulis langsung di widget.
2. **Komponen bersama dibuat sekali di `lib/ui/`.** Kartu, tombol 3D, baris pengaturan, dan teks dua bahasa dipakai ulang di semua halaman.
3. **Satu berkas per halaman** di `lib/screens/`. Tidak ada gaya yang saling menimpa antarhalaman.

## Rencana pembangunan

Setiap tahap diakhiri dengan aplikasi yang bisa dijalankan di browser dan HP.

| Tahap | Isi | Status |
|---|---|---|
| 1. Fondasi | Proyek Flutter (Android, web, Linux), tema dari design system, font Arab, antarmuka kanan-ke-kiri, materi dari `shaharil.json`, penyimpanan profil, halaman awal sementara. | Selesai |
| 2. Inti belajar | Port aturan progres ke Dart; bank soal dihitung oleh `content.ts` lewat `sync-mobile.mjs` (ID dan urutan sama dengan web). Kerangka aplikasi, UI kit, halaman Perjalanan, Wahdah, dan Pelajaran: kartu belajar, pilihan arti, dengar lalu pilih, susun kalimat, percakapan dengan pengenalan suara, bacaan dengan audio per kalimat, kuis, petunjuk, dan hasil. Rekaman 1× dan 0,75×, suara perangkat untuk teks tanpa rekaman. Ulangan, Kosakataku, dan Ringkasan. | Selesai |
| 3. Maskot | Lapisan maskot dan kendaraan diekspor dari `mascot.js` dan `vehicles.js`, disusun di Dart. Maskot di adegan kosakata, teman belajar yang bereaksi dan berbalon, halaman Teman belajar dan toko, info item, animasi naik level. | Selesai |
| 4. Onboarding dan Akun | Slide pengenalan, bahasa (awal dari bahasa perangkat), warna Hudhud, cara mulai, tes penempatan A1–A2 (soal dari `placement.ts`). Tur per halaman (isi dari `tours.ts`). Halaman Akun: kemajuan, pengaturan, tetes bantuan, tutorial ulang, ekspor (`share_plus`) dan impor (`file_picker`) cadangan yang kompatibel dengan web, mulai ulang. Mode Demo dan pemasangan PWA hanya ada di web. | Selesai |
| 5. Peta | Peta globe Rihlah dan peta stasiun digambar ulang dengan `CustomPainter` dari GeoJSON yang sama dengan web. | Berikutnya |
| 6. Rilis | Ikon Midad, `applicationId` final, kunci tanda tangan, AAB. Halaman dan pengaturan sementara dihapus. | Belum |

### Menyamakan versi web

Versi web React dirapikan mengikuti Flutter, halaman demi halaman:

- Komponen React yang bisa dipakai ulang dibuat di `app/src/ui/kit/`, dengan nama dan aturan yang sama dengan widget Flutter (`Card`, `Button`, `Bilingual`, `PageHeader`, `SettingsGroup`, `SettingsRow`, `Switch`, `Segmented`, `ProgressBar`, `Badge`, `StatTile`).
- Setiap halaman yang selesai di Flutter langsung disamakan di React memakai kit tersebut, lalu CSS lama halaman itu dihapus.
- Urutan halaman: Perjalanan, Wahdah, Pelajaran, lalu Profil dan Teman belajar.

## Build dan rilis

| Langkah | Keterangan |
|---|---|
| APK debug | Sudah bisa dibuat langsung di mesin pengembang (`flutter build apk --debug`, sekitar 70 detik). |
| Ikon aplikasi | Masih ikon bawaan Flutter. Diganti ikon Midad dari `app/public/icon-512.png`. |
| Package name | Sementara `com.example.midad`. Wajib diganti ke nama final (misalnya `app.midad`) sebelum unggahan pertama ke Play Store, karena tidak bisa diubah setelahnya. Cukup ubah `applicationId` di `android/app/build.gradle.kts`. |
| APK atau AAB rilis | Perlu kunci tanda tangan (keystore) yang disimpan di luar repo. Play Store memakai format AAB (`flutter build appbundle`). |
| Build otomatis | Opsional: GitHub Actions membangun APK atau AAB di setiap rilis dan menyimpannya sebagai artefak. |
