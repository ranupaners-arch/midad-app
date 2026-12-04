# Midad (مِداد)

Aplikasi belajar bahasa Arab dengan antarmuka RTL, hudhud sebagai teman belajar, dan perjalanan dari Nusantara ke dunia Arab. Rilis ini memuat tiga wahdah pertama. Materi masih memerlukan tinjauan pengajar bahasa Arab.

## Menjalankan proyek

```sh
npm ci
npm run dev
```

Gunakan Node.js 22.12 atau lebih baru. Aplikasi pengembangan tersedia di `http://127.0.0.1:5173/`. `npm run dev:landing` membuka landing page setelah dependensi di `landing/` dipasang.

| Perintah | Kegunaan |
|---|---|
| `npm run check` | Validasi CSS, data, dan maskot |
| `npm run typecheck` | Periksa tipe TypeScript |
| `npm run build` | Validasi dan bangun aplikasi PWA |
| `npm run build:site` | Bangun landing dan aplikasi ke `dist/site/` |

Untuk melihat build aplikasi lokal, jalankan `npm run build` lalu `npm run preview`.

## Materi dan data

- Alur belajar mencakup mufradat, pola, hiwar, bacaan, latihan, kuis, dan pengulangan. Tahdid A1/A2 tersedia saat onboarding. [Kurikulum](/docs/notion/09-Kurikulum-CEFR.md)
- Progres tersimpan di browser dan dapat diekspor atau dipulihkan dari Akun. Sinkronisasi server belum tersedia.
- MP3 produksi berada di `app/src/assets/audio/`. Wahdah 1 ikut precache, Wahdah 2 dicache setelah digunakan, dan Wahdah 3 memakai suara perangkat jika tersedia. Pengenalan suara bergantung pada browser dan koneksi.
- `design-system/` menyimpan token, ikon, logo, dan panduan aset. Regenerasi CSS dengan `npm run build:css` setelah mengubah token. [Design system](design-system/README.md)

## Aplikasi mobile (Flutter, Android)

Pengembangan aplikasi mobile Midad (APK Android, juga bisa dijalankan di browser dan desktop) berada di `mobile/`, ditulis ulang dengan Flutter (Dart) memakai materi dan design system yang sama dengan aplikasi web. Rencana pembangunan per tahap, aturan kerapian, cara menjalankan, dan langkah build APK ada di [mobile/README.md](mobile/README.md).

```sh
node scripts/sync-mobile.mjs   # buat token tema dan salin materi ke mobile/
cd mobile && flutter run -d chrome
```

## Deploy

Landing memakai `https://midad.kukerjain.dev/` dan PWA memakai `https://midadapp.kukerjain.dev/`. Keduanya disajikan Nginx dari satu rilis `dist/site/`, melalui document root berbeda. [Langkah deploy](deploy/README.md). [Arsitektur](docs/arsitektur-saas.md) · [Contoh konfigurasi Nginx](deploy/nginx.conf)
