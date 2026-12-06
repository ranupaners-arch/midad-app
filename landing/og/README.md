# Template gambar pratinjau (og:image)

Sumber gambar `landing/public/og/midad.png` (1200×630) yang dipakai pratinjau tautan di WhatsApp, X, Facebook, dan hasil pencarian. Bukan bagian dari build biasa: hasil render di-commit, jadi CI dan VPS tidak perlu Chrome.

## Isi folder

| Berkas | Fungsi |
| --- | --- |
| `template.html` | Tata letak opsi mockup HP (latar teal, logo, tagline, tombol, dua HP). |
| `template.css` | Gaya dan ukuran kanvas. Font Nunito diambil dari `@fontsource/nunito` di `landing/node_modules`. |
| `render.mjs` | Skrip render ke PNG. |
| `README.md` | Berkas ini. |

Aset tidak disalin ke sini. Template merujuk berkas aslinya:

- Logo: `design-system/assets/logo/variants/midad-horizontal-white.svg`
- Ornamen bintang delapan: `design-system/assets/onboarding/26-bintang-delapan-emas.svg`
- Layar depan (kosakata): `landing/public/screenshots/kosakata.png`
- Layar belakang (percakapan): `landing/public/screenshots/percakapan.png`

Kedua tangkapan layar itu juga dipakai komponen pratinjau produk di landing. Cukup ganti berkasnya, lalu render ulang gambar OG.

## Ganti tangkapan layar

1. Ekspor layar terbaru dari aplikasi, rasio potret (sumber sekarang 390×780).
2. Timpa `landing/public/screenshots/kosakata.png` (HP depan) dan/atau `landing/public/screenshots/percakapan.png` (HP belakang, sedikit miring di belakang).
3. Render ulang (perintah di bawah), cek hasilnya, lalu commit PNG barunya.
4. Naikkan `OG_IMAGE_VERSION` di `landing/src/site.ts` supaya cache platform sosial memakai gambar baru.

Jangan merapikan atau memotong logo dan bintang di folder ini; ubah sumbernya di `design-system/`.

## Render ulang

Dari akar repo, setelah dependensi landing terpasang (`npm --prefix landing ci`):

```sh
npm --prefix landing run og
```

Perintah yang sama: `npm --prefix landing run build:og`. Butuh Chrome (atau Chromium) di mesin, atau paket Playwright di akar repo. Atur `CHROME` jika biner browser-nya tidak ada di `PATH`. Tambah `--debug` untuk menampilkan bingkai aman saat merender.

Keluaran: `landing/public/og/midad.png` (tepat 1200×630). Commit berkas itu bersama perubahan template bila ada.
