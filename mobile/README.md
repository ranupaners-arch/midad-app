# Midad untuk Android (Flutter)

Tulis ulang aplikasi Midad dengan Flutter (Dart). Aplikasi web di `app/` tetap berjalan; keduanya memakai materi dan design system yang sama.

## Menyiapkan

```bash
node scripts/sync-mobile.mjs   # dari akar repo: buat tokens.g.dart dan salin materi ke mobile/assets/content
cd mobile
flutter pub get
flutter run -d linux           # jalankan sebagai aplikasi desktop selama pengembangan
```

Jalankan ulang `sync-mobile.mjs` setiap kali `design-system/tokens.json` atau materi di `app/src/domain/shaharil.json` berubah.

## Struktur

- `lib/theme/tokens.g.dart`: warna, jarak, radius, dan tepi 3D dari `design-system/tokens.json` (dibuat otomatis, jangan diedit).
- `lib/theme/theme.dart`: tema terang/gelap, font Readex Pro, Noto Naskh Arabic, dan Nunito.
- `lib/domain/`: materi wahdah (`content.dart`) dan profil (`profile.dart`) dengan bentuk JSON yang sama seperti versi web.
- `lib/data/profile_store.dart`: penyimpanan profil di perangkat (kunci `midad.profile.v1`).
- `lib/ui/bilingual.dart`: teks Arab dengan terjemahan di bawahnya.
- `assets/fonts/`: font variabel dari Google Fonts beserta lisensi OFL-nya.

Package name sementara: `com.example.midad`. Ganti sebelum rilis pertama ke Play Store.
