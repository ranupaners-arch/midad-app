# Deploy Midad pada dua subdomain

- Landing: https://midad.kukerjain.dev/
- PWA: https://midadapp.kukerjain.dev/ (service worker dan manifest ber-scope `/` pada origin ini).

## Build

Gunakan checkout bersih dari `origin/main` dan Node.js >=22.12.

```sh
npm ci
npm test
npm run build:site
```

`build:site` juga menjalankan check dan typecheck. Hasil `dist/site/` memuat landing; `dist/site/app/` memuat PWA. URL produksi landing sudah mengarah ke subdomain PWA. Untuk lingkungan lain, set `SITE_URL` dan `PUBLIC_APP_URL` ketika build. Dev landing memakai aplikasi lokal port 5173 secara bawaan.

## VPS

1. Buat DNS A untuk `midad` dan `midadapp` ke IPv4 VPS. Tambahkan AAAA hanya jika IPv6 VPS siap.
2. Pasang Nginx dan Certbot sesuai OS VPS; buka port 80 dan 443.
3. Unggah seluruh isi `dist/site/` ke direktori rilis baru, misalnya `/var/www/midad/releases/20261201-1/`. Buat symlink `/var/www/midad/site` ke direktori tersebut. Jangan mengunggah bertahap ke rilis yang sedang dilayani.
4. Pasang `deploy/nginx.conf`, aktifkan virtual host, jalankan `nginx -t`, lalu reload Nginx.
5. Setelah kedua nama domain teresolusi, jalankan `certbot --nginx -d midad.kukerjain.dev -d midadapp.kukerjain.dev` dan aktifkan redirect HTTP ke HTTPS. Periksa pembaruan sertifikat dengan `certbot renew --dry-run`.

Simpan rilis sebelumnya untuk rollback symlink. Saat merilis versi berikutnya, sertakan aset ber-hash rilis sebelumnya pada folder aset rilis baru selama masa transisi agar tab lama masih dapat memuat modul dan audio. Jangan menimpa HTML, manifest, atau worker baru dengan versi lama.

## Verifikasi setelah deploy

- Landing dan metadata canonical memakai `midad.kukerjain.dev`; tombol belajar menuju `midadapp.kukerjain.dev`.
- Manifest, ikon kepala Hudhud, worker, dan audio tersedia pada root subdomain aplikasi. Berkas aset hilang menghasilkan 404.
- Uji HP fisik dari onboarding, Wahdah 1–3, kuis, hadiah, dan pengulangan; periksa izin mikrofon.
- Pasang PWA, reload offline, putar audio Wahdah 1 dan audio Wahdah 2 yang sudah dipakai, lalu uji pembaruan versi.
- Dari Akun, coba kedua pilihan Mode Demo dan keluar; profil asli tetap utuh.

Progres berada di penyimpanan browser origin aplikasi. Data pada localhost atau domain lain tidak otomatis berpindah; gunakan ekspor dan impor dari Akun. Landing dan PWA belum menggunakan backend akun bersama.

## Memperbarui konfigurasi cache

Workflow pada branch `ci/deploy-vps-github-actions` mengunggah `dist/site/` dan mengganti symlink. Ia tidak memasang konfigurasi Nginx. Setelah merge perubahan `deploy/nginx.conf`, terapkan blok cache dan virtual host pada konfigurasi aktif VPS sambil mempertahankan TLS Certbot, lalu `nginx -t` dan reload. Jangan mengganti konfigurasi HTTPS aktif dengan contoh HTTP mentah.

Cloudflare dapat menyimpan 404 lama. Setelah origin diperbaiki, purge URL yang terdampak melalui Cloudflare; pastikan Cache Rules tidak menimpa `no-store` untuk respons gagal. Verifikasi 404 dari origin dan domain publik dengan GET, serta ulangi permintaan untuk memastikan tidak muncul cache HIT dengan TTL setahun. Aset ber-hash yang berhasil tetap immutable; ikon memiliki cache satu hari.

Konfigurasi juga membatasi mikrofon ke origin sendiri (kamera dan lokasi dimatikan), memasang CSP untuk aset lokal, serta menjaga header keamanan pada respons aset dan error. Pertahankan HSTS pada konfigurasi TLS yang sudah aktif; `includeSubDomains` hanya diaktifkan setelah cakupan HTTPS subdomain yang dikelola dipastikan. Brotli bersifat opsional; gzip tetap digunakan tanpa memasang modul server tambahan.
