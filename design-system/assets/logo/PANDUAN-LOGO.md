# Midad: panduan logo Hudhud ض (logo utama)

## 1. Logo
- **Ide:** hudhud yang tubuhnya huruf **ض**. Lingkaran ض menjadi badan, mangkuknya menjadi ekor, dan kepala berjambul menjadi titiknya. Bahasa Arab dikenal sebagai *lughat aḍ-ḍād*, dan hudhud adalah maskot Midad. Teknik ini berakar pada tradisi kaligrafi zoomorfik Islam.
- **Detail:**
  - Badan meruncing seperti goresan qalam.
  - Ujung ekor dan gigi ض dipotong miring 30°.
  - Jambul emas mengikuti warna jambul hudhud asli.
  - Titik huruf *i* pada "midad" berbentuk tetes tinta.

| Versi | File |
|---|---|
| Horizontal Latin (utama) | `midad-horizontal.svg` · latar gelap: `midad-horizontal-dark.svg` |
| Horizontal Arab (RTL, simbol di kanan) | `midad-horizontal-ar.svg` |
| Bertumpuk (simbol, مداد, midad) | `midad-stacked.svg` |
| Simbol | `midad-symbol.svg` (teal + jambul emas tua) · `-mono` (satu warna) · `-reversed` (krem + emas) |
| Simbol ukuran sedang (48–96 px) | `midad-symbol-small.svg` (tiga bulu jambul lebih tebal) |
| **Ukuran ≤ 32 px** | `midad-favicon-head.svg` / `-mono`: **kepala dan jambul saja** |
| Ikon aplikasi | `midad-app-icon.svg` · maskable: `midad-app-icon-maskable.svg` · favicon kotak: `midad-favicon-tile.svg` |
| Wordmark | `midad-wordmark-latin.svg` · `midad-wordmark-arabic.svg` |

- **`variants/`:** versi hitam, putih dan teal dari tiap lockup (SVG + PNG 1200).
- **`web/`:** semua ikon berwarna (`icon-192/512.png`, `maskable-512.png`, `apple-touch-icon.png`), `favicon.ico` (16/32/48, kepala hudhud), `favicon.svg`, `site.webmanifest` dan `head-snippet.html`.
- **Pratinjau mockup:** `docs/pratinjau/logo-hudhud-mockup.png`.

## 2. Ruang kosong
Sisakan ruang kosong minimal **1 × diameter kepala hudhud** di semua sisi logo. Ruang ini ikut membesar atau mengecil bersama logo.

## 3. Ukuran minimum

| Versi | Layar | Cetak |
|---|---|---|
| Horizontal | lebar 120 px | lebar 30 mm |
| Bertumpuk | lebar 96 px | lebar 24 mm |
| Simbol penuh | 48 px (di bawah 96 px pakai `-small`) | 12 mm |
| Kepala saja | 16 px | 5 mm |

Di bawah 48 px, simbol penuh **tidak dipakai**. Gunakan versi kepala saja.

## 4. Warna (dari `design-system/tokens.json`)

| Nama | HEX | RGB | CMYK (perkiraan) | Pakai untuk |
|---|---|---|---|---|
| Tinta teal (`brand`) | #0F766E | 15 118 110 | 87 0 7 54 | Badan, kepala, wordmark |
| Emas tua (`gold-strong`) | #B5871A | 181 135 26 | 0 25 86 29 | Jambul di latar terang |
| Emas (`gold`) | #E9B949 | 233 185 73 | 0 21 69 9 | Jambul di latar teal atau gelap |
| Krem kertas (`surface-000`) | #FBF6EC | 251 246 236 | 0 2 6 2 | Logo terbalik, latar |
| Tinta (`ink`) | #2A211A | 42 33 26 | 0 21 38 84 | Teks Latin di versi bertumpuk |

Nilai Pantone belum ditetapkan. Cocokkan dengan swatch fisik sebelum mencetak.

**Pasangan yang disetujui:**
- teal + emas tua di putih atau krem
- krem + emas di teal
- krem + emas di latar gelap (#101817)
- satu warna teal, hitam, atau putih

## 5. Tipografi
- Wordmark Latin dan Arab **digambar sebagai path**, bukan dari font. Tidak ada masalah lisensi font untuk logonya.
- Teks pendamping memakai font yang sudah ada di design system aplikasi.

## 6. Jangan
- Jangan memisahkan kepala dari badan ض, kecuali memakai file kepala-saja resmi untuk ukuran kecil.
- Jangan membalik logo secara horizontal: ض-nya jadi salah.
- Jangan mengganti warna jambul di luar palet.
- Jangan meregangkan, memutar, atau menambah bayangan, garis tepi, gradien atau efek.
- Jangan mengubah susunan lockup.
- Jangan mengetik ulang wordmark dengan font.

## 7. Catatan serah terima
- **Sudah diuji:**
  - render 16/32/64 px (simbol penuh, ikon aplikasi, kepala saja)
  - versi satu warna dan terbalik
  - audit SVG: tanpa teks hidup, raster atau filter. Satu catatan: mata di lockup bertumpuk kecil, dan itu sudah ditangani dengan versi kepala saja untuk ukuran kecil.
- **Belum:**
  - tinjauan bentuk ض oleh kaligrafer atau pengajar bahasa Arab
  - cek merek dagang (DJKI / WIPO Global Brand Database)
  - uji ikon di perangkat fisik
  - PDF/EPS untuk percetakan
- **Mockup tab browser** di board memakai simbol penuh. Di aplikasi, favicon memakai versi kepala saja.
- **Sumber:** `source/d3gen.py` (bentuk simbol) dan `source/kitgen.py` (semua SVG di folder ini). Jalankan `python kitgen.py` dari folder `source/`. Ikon PNG di `web/` dan `app/public/` dirender dari SVG tersebut.
- Board presentasi lengkap tidak disertakan di repo; pratinjau mockup ada di `docs/pratinjau/logo-hudhud-mockup.png`.
