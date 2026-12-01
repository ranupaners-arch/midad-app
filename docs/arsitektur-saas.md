# Arsitektur SaaS Midad (landasan)

Status: landing page selesai; login belum dibangun. Dokumen ini mencatat keputusan agar tahap berikutnya tidak merusak yang sudah ada.

## Peta URL

| Path | Isi | Sumber |
|---|---|---|
| `/` | Landing page (Astro, statis) | `landing/` |
| `/masuk` | Placeholder login (`noindex`) | `landing/src/pages/masuk.astro` |
| `/app/` | Aplikasi belajar (PWA) | `app/` |
| `/api/` | Cadangan untuk backend/auth | belum ada |

Satu domain, satu nginx di VPS. Landing dan app punya build terpisah supaya service worker app (scope `/app/`) tidak menyentuh landing.

## Perintah

- `npm run dev:landing`: landing di http://127.0.0.1:4321/
- `npm run build:site`: build app + landing, hasil gabungan di `dist/site/`
- Contoh nginx: `deploy/nginx.conf`

Aset landing (maskot, ikon, token CSS) disalin dari `design-system/` oleh `landing/scripts/sync-assets.mjs`. Salinan tidak di-commit; ubah sumbernya di `design-system/`.

## Rencana login (belum dikerjakan)

Prinsip: app tetap offline-first dan akun bersifat opsional. Tanpa akun, profil `midad.profile.v1` tetap di browser.

1. Backend kecil di `server/` (Node), Postgres di VPS, sesi lewat cookie `HttpOnly; Secure; SameSite=Lax`, diproksikan nginx pada `/api/`. Same-origin menghindari CORS.
2. Layar masuk dan daftar di `/masuk` dan `/daftar`, status akun di profil app.
3. Sinkronisasi: unggah profil v1 (format ekspor yang sudah ada), selesaikan konflik berdasarkan timestamp terbaru per bagian, dan konfirmasi pengguna bila keduanya berubah.
4. Keamanan: hash sandi argon2id, batas laju, verifikasi email, hapus akun, kebijakan privasi. Secret lewat env, tidak masuk repo.
5. Tes: alur masuk/keluar, offline tetap jalan, impor profil lama.

Keputusan terbuka: metode masuk (email+sandi, Google, magic link), kerangka server (Fastify/Hono) atau auth pihak ketiga yang di-host sendiri.

## Verifikasi rilis di VPS

- Bangun dari satu commit rilis dengan `npm ci` dan `npm run build:site`. Unggah hanya isi `dist/site/` dan simpan salinan rilis sebelumnya untuk rollback.
- Aktifkan HTTPS, periksa konfigurasi dengan `nginx -t`, lalu pastikan `/app/` memasang service worker berskala `/app/`.
- Periksa bahwa berkas yang hilang mengembalikan 404. Untuk MP3, permintaan `Range: bytes=0-99` harus memperoleh `206`, `Content-Range`, dan tipe `audio/mpeg`.
- Uji reload offline, globe, audio Wahdah 1, serta audio Wahdah 2 setelah diputar. Uji pembaruan dari versi sebelumnya dengan checkpoint aktif. Verifikasi audio dan izin mikrofon di HP fisik.
- Jalankan `npm run test:workflow` untuk bukti alur belajar. Tambahkan `MIDAD_TEST_VIDEO=1` jika Playwright FFmpeg telah dipasang dan rekaman video diperlukan.
