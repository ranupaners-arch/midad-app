# Midad untuk Android (Flutter)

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
