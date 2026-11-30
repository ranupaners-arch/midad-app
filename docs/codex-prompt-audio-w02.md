# Prompt untuk Codex — masukkan 100 klip audio wahdah 2 ke aplikasi Midad

Tempel seluruh isi di bawah garis ini sebagai prompt Codex.

---

Tugas: masukkan 100 klip audio wahdah 2 ke aplikasi Midad, di repo ini.

Konteks kode yang sudah ada (baca dulu, jangan ditulis ulang):
- `app/src/ui/audioAssets.ts` memetakan rekaman lewat `import.meta.glob('../assets/audio/*/*.mp3')`; kunci audio berbentuk `<folder>/<nama>` tanpa `.mp3`, mis. `w02/v01`.
- `app/src/ui/useAudio.ts` sudah memakai `recordingFor()`, dan bila tidak ada rekaman ia jatuh ke `speechSynthesis`. Pemutar audio dan tombol 0,75× tidak perlu diubah.
- `app/src/domain/content.ts` (baris 108 dan 114) membentuk kunci `${audioFolder}/${word.id}` untuk mufradat dan `${audioFolder}/${line.id}` untuk hiwar; unit 2 memakai folder `w02`.

Sumber bahan:
- 100 berkas MP3 final di `hasil-teman/audio/w02/` (mono 24 kHz 48 kbps). Jangan dienkode ulang, jangan diubah namanya.
- Peta nama ada di kolom `file` pada `tugas-TEMAN-wahdah2.csv` (contoh `audio/w02/v01.mp3`); semua 100 baris memakai folder yang sama.
- Panduan asal pengerjaan: `PETUNJUK-TEMAN.md`.

Yang harus dikerjakan:
1. Salin ke-100 MP3 ke `app/src/assets/audio/w02/`, nama berkas persis seperti kolom `file` (tanpa mengubah ekstensi atau spasi).
2. Jangan membuat, menghapus, atau mengubah folder audio unit lain (`w01`, `ln`, `w03`) dan jangan menyunting CSV.
3. Pastikan MP3 ikut masuk precache PWA: jalankan `npm run build` lalu cek berkas `w02/*.mp3` ada di keluaran `dist/app`.
4. Tambahkan `app/src/ui/audioAssets.test.ts` yang memastikan setiap kunci audio unit 2 — kumpulkan dari `SHAHARIL_UNITS[1]` lewat `questions()` untuk `q.word?.audioKey` dan `q.audioKey`, plus `u.dialogue` — punya URL dari `recordingFor()`. Jangan mengubah tes yang sudah ada.

Batasan:
- Jangan mengubah teks Arab, gaya, tata letak, atau perilaku layar lain.
- Jangan `git commit`, jangan mengubah `package.json`.
- Abaikan pekerjaan lain yang belum selesai: jangan menyentuh `app/src/screens/Wardrobe.tsx`, `app/src/screens/Placement.tsx`, `app/src/screens/Welcome.tsx`, `app/src/stations.css`, `app/src/wardrobe.css`, `app/src/ux-logo.css`, `app/src/ui/StationMap.tsx`, `app/src/ui/Icon.tsx`, `tests/wardrobe.spec.ts`, `tests/stations.spec.ts`, `tests/logo.spec.ts`. Empat tes e2e di sana memang sedang merah dan bukan bagian tugas ini.

Pemeriksaan yang harus lolos sebelum selesai: `npm run typecheck`, `npm test`, `npm run check`, `npm run build`.

Laporan akhir yang saya butuhkan: jumlah berkas yang disalin dan tujuannya, hasil nyata tiap perintah di atas (lulus/gagal apa adanya), daftar kunci audio unit 2 yang tidak menemukan berkasnya bila ada, serta hal yang tidak kamu kerjakan beserta alasannya.
