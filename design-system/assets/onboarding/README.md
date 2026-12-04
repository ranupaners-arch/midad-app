# Aset onboarding

Elemen layar pembuka (splash) dan tiga slide pengenalan aplikasi, dari `elemen.zip` dengan acuan tampilan di `preview.zip` (milik tim desain, tidak disimpan di repo).

Dipakai oleh `app/src/screens/Intro.tsx` (slide) dan `app/index.html` (splash).

## Alur

1. **Splash**: simbol Hudhud di alas isometrik, `مِدَاد`, "MIDAD", tagline `أَبْحِرْ مَعَ الْهُدْهُدِ`, titik muat. Terang (krem) dan gelap.
2. **Slide 1** (latar teal): ilustrasi Hudhud, judul dan tagline krem.
3. **Slide 2** (latar krem): metode `اُنْظُرْ وَاسْتَمِعْ وَأَعِدْ`, tiga ubin isometrik dalam kotak jangkar emas.
4. **Slide 3** (latar emas): `كُلُّ وَحْدَةٍ مِينَاءٌ جَدِيدٌ`, ubin rute perahu, kurma, koin XP.

Kerangka setiap slide: indikator halaman, tombol squircle (panah; centang di slide terakhir), dan `تَخَطَّ` (lewati). Desktop memakai kanvas krem hangat.

## Berkas

| Nomor | Isi |
|---|---|
| 01 | Simbol Hudhud krem-emas (splash) |
| 02, 03 | Slide 1: ilustrasi lengkap; alas isometrik saja |
| 04, 04b | Slide 2: ilustrasi metode lengkap (varian A dipakai; varian B dengan ikon lidah/mulut) |
| 05 sampai 08 | Slide 2: ubin ikon terpisah dan kotak jangkar |
| 09 sampai 12 | Slide 3: ilustrasi lengkap; ubin rute, kurma, koin XP terpisah |
| 13 sampai 16 | Tombol squircle: krem/teal, panah/centang |
| 17 sampai 25 | Indikator halaman HP (krem, teal, teal tua) |
| 26 sampai 29 | Dekorasi: bintang delapan, kompas, cincin, tetes tinta |
| 30 sampai 34 | Latar teal, krem, emas, gelap; kanvas web |
| 35 sampai 37 | Indikator halaman web |
| 38, 38b | Splash: Hudhud di alas isometrik tanpa dekorasi, versi gelap dan terang. Diturunkan dari 02 di repo ini, bukan dari zip. |
| `teks-kontur/` 40 sampai 52 | Judul, subjudul, dan label tombol sebagai path (Readex Pro). Hanya acuan bentuk: di aplikasi teks ditulis sebagai teks biasa agar bisa diterjemahkan dan dibaca pembaca layar. |

Warna latar dan teks slide memakai warna tetap dari ilustrasi (teal `#0f766e`, teal tua `#094a45`, krem `#fbf6ec`, emas `#e9b949`, gelap `#101817`), sehingga tidak berubah di tema gelap.
