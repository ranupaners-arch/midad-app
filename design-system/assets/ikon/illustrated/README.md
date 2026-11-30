# Ilustrasi ikon Midad

Sembilan SVG vektor transparan, disiapkan dari `New Icons of Midad.zip` milik pengguna. Kesembilan SVG sudah dipakai oleh komponen `Icon` di antarmuka. JPG asli tidak disimpan di repo; sumbernya tetap tersedia dalam ZIP asli pengguna.

Semua SVG memiliki `viewBox="0 0 1024 1024"`, ukuran bawaan 512 × 512, dan margin transparan konsisten pada sisi terpanjang. Warna asli dipertahankan sebagai palet hingga 20 warna; tekstur raster halus disederhanakan menjadi bidang vektor. Tidak ada gambar raster yang disisipkan ke SVG.

| SVG siap pakai | Isi | Ukuran |
|---|---|---|
| [star.svg](star.svg) | Bintang | 18.5 KB |
| [book.svg](book.svg) | Buku | 63.6 KB |
| [compass.svg](compass.svg) | Kompas | 53.2 KB |
| [chest.svg](chest.svg) | Peti | 40.9 KB |
| [ink-drop.svg](ink-drop.svg) | Tetes tinta | 37.9 KB |
| [journey.svg](journey.svg) | Rute perjalanan | 54.7 KB |
| [trophy.svg](trophy.svg) | Piala | 25.1 KB |
| [qalam.svg](qalam.svg) | Qalam | 27.1 KB |
| [wardrobe.svg](wardrobe.svg) | Gantungan pakaian | 63.0 KB |

Total SVG: **384.0 KB**, sekitar **95.9% lebih kecil** daripada total JPG (9.1 MB). Ukuran di atas adalah file mentah sebelum gzip/Brotli.

## Penggunaan

Impor hanya aset yang diperlukan lewat bundler:

```tsx
import starUrl from '../../../design-system/assets/ikon/illustrated/star.svg';

<img src={starUrl} width={48} height={48} alt="Bintang" />
```

Untuk gambar dekoratif, gunakan `alt=""`. Atur ukuran melalui CSS atau atribut width/height dengan rasio 1:1. Ilustrasi memakai warna tetap; koleksi SVG `currentColor` di folder induk tetap tersedia untuk ikon monokrom.

[preview.html](preview.html) menampilkan seluruh ikon pada latar terang dan gelap. Hasil telah diperiksa melalui Chromium, termasuk transparansi latar dan celah pada kompas, piala, serta gantungan.

## Pembuatan ulang

```sh
uv run scripts/prepare-illustrated-icons.py --source-zip "/path/to/New Icons of Midad.zip"
```

Skrip mengunci versi Pillow dan VTracer tanpa menambah dependensi aplikasi. Latar putih di luar objek dan celah tertutup yang teridentifikasi dihapus; highlight putih, layar kompas, halaman buku, serta bagian kapal tetap dipertahankan. Siluet vektor membersihkan fringe JPG dan celah subpiksel hasil tracing. Script memverifikasi SHA-256 sumber sebelum mengolahnya.

`manifest.json` memuat pemetaan nama dalam ZIP, ukuran, checksum sumber dan hasil SVG, serta metode konversi.

## Pemetaan komponen Icon

`star` → bintang, `book` → buku, `compass` → kompas, `chest` → peti, `drop` → tetes tinta, `route` → perjalanan, `trophy` → piala, `pen` → qalam, dan `wardrobe` → gantungan. Definisi garis lama untuk kesembilan ikon sudah dihapus dari `Icon.tsx`.
