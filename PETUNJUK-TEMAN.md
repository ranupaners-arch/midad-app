# Petunjuk membuat audio wahdah 2 (untuk teman Mfikry)

Dibuat Homuka, 29 Nov 2026. Semua audio = **suara sintetis (dibuat dengan AI)**. Teks Arab berstatus "cek user". Ketentuan penggunaan keluaran Gemini belum dicek: Mfikry yang memutuskan boleh atau tidaknya memakai akun pribadimu.

## Tugasmu
Berkas `tugas-TEMAN-wahdah2.csv` (100 baris; buka dengan Excel/Google Sheets, UTF-8). 96 baris harus **direkam**, 4 baris tinggal **disalin** (kolom `cara`).
Rincian suara: narrator 57, nur 19, yuki 11, salim 8, musa 5. Batch B5–B10 (urutan jangan diubah).

## Langkah per klip
1. Buka Google AI Studio → Text to speech (aistudio.google.com/generate-speech). Model: **Gemini 3.8 Flash TTS** (`gemini-3.8-flash-tts`), mode **satu pembicara**. Setelan lain dibiarkan bawaan.
2. Pilih suara sesuai kolom `nama_suara_aistudio` lewat *Open voice settings* → cari namanya. **Satu tokoh = satu suara, tidak boleh diganti** (narrator Iapetus, nur Autonoe, yuki Vindemiatrix, salim Schedar, musa Umbriel).
3. Kotak **Style**: tempel isi kolom `style_prompt` persis (jangan diubah).
4. Kotak **Speech block text**: tempel isi kolom `teks_arab` persis. Jangan diketik ulang, jangan tambah atau buang harakat. Hanya teks Arab, tanpa kata lain.
5. Buat suaranya, unduh (biasanya WAV), lalu ubah ke **MP3 mono 24 kHz 48 kbps**:
   `ffmpeg -i klip.wav -ac 1 -ar 24000 -b:a 48k klip.mp3`
6. Beri nama persis seperti kolom `file` (mis. `audio/w02/v01.mp3` → folder `audio\w02\`, berkas `v01.mp3`). Kumpulkan di folder `hasil-teman\audio\w02\`.
7. Isi kolom `selesai` (ya) dan `catatan_pembuat` di CSV.

## Urutan kerja per suara
Dalam satu batch kerjakan per suara (semua narrator dulu, lalu tokoh lain) supaya pengaturan suara tidak berganti-ganti.

## Baris `cara = salin dari ...`
Jangan direkam. Setelah klip sumbernya jadi, salin berkas MP3 sumbernya dengan nama baru. Empat baris: `w02/x08`, `w02/g01`, `w02/x08-model`, `w02/r05`.

## Klip sapaan (kolom `tambahan_sapaan` berisi "ya")
`w02/h02` dan `w02/h02-c1` memuat «صَبَاحُ النُّورِ» / «مَسَاءُ النُّورِ». Style-nya sudah berisi kalimat tambahan; cukup tempel apa adanya.

## Kalau ada masalah
- **Salah ucap** (harakat, kata hilang/tambah, kata akhir berhenti): ulang maksimal 2 kali dengan Style yang sama, catat di `catatan_pembuat`. Jangan ubah prompt sendiri. Kalau tetap salah, tandai dan lanjut.
- **Model atau suara tidak tersedia, ada setelan baru, ada kuota/captcha:** berhenti dan kabari Mfikry. Jangan ganti model atau suara diam-diam.
- Satu **klip kontrol** per suara per batch (buat ulang satu klip B0 suara yang sama, nama `kontrol-<suara>-<batch>.mp3`) supaya Mfikry bisa membandingkan konsistensi suara.

## Jangan
- Mengubah `manifest-audio.csv` (satu orang saja, Pramabor, yang menggabungkan hasil dan mengisi status).
- Memakai teks dari buku pelajaran lain atau menempelkan Arab dari luar CSV.
- Menyebut atau menyalin nama buku rujukan mana pun di berkas yang dikirim.

## Setelah selesai
Kirim folder `hasil-teman\` (MP3 + CSV yang sudah diisi) ke Mfikry. Klip baru belum masuk aplikasi sampai Mfikry mendengar dan menilai (`lulus` / `ulang: alasan`).
