// DIBUAT OTOMATIS dari design-system/tokens.json oleh scripts/sync-mobile.mjs. Jangan edit manual.
// ignore_for_file: constant_identifier_names
import 'package:flutter/painting.dart';

/// Tepi 3D Midad: bayangan padat ke bawah tanpa blur, seperti tombol fisik.
class Edge3d {
  const Edge3d(this.height, this.color);
  final double height;
  final Color color;
  BoxShadow get shadow => BoxShadow(color: color, offset: Offset(0, height));
}

/// Warna Midad untuk satu tema.
class MidadTokens {
  const MidadTokens({
    required this.surface000,
    required this.surface100,
    required this.surface200,
    required this.line,
    required this.lineStrong,
    required this.ink,
    required this.inkMuted,
    required this.inkSubtle,
    required this.brand,
    required this.brandStrong,
    required this.brandSoft,
    required this.brandInk,
    required this.onBrand,
    required this.gold,
    required this.goldStrong,
    required this.goldSoft,
    required this.onGold,
    required this.date,
    required this.dateSoft,
    required this.lantern,
    required this.lanternSoft,
    required this.lanternInk,
    required this.success,
    required this.successStrong,
    required this.successSoft,
    required this.successInk,
    required this.onSuccess,
    required this.danger,
    required this.dangerStrong,
    required this.dangerSoft,
    required this.dangerInk,
    required this.onDanger,
    required this.focus,
    required this.scrim,
    required this.edgeCard,
    required this.edgeBrand,
    required this.edgeGold,
    required this.edgeSuccess,
    required this.edgeDanger,
  });

  /// Latar halaman (krem kertas). Dasar semua layar.
  final Color surface000;
  /// Kartu, sheet, tombol sekunder, pilihan jawaban.
  final Color surface100;
  /// Area cekung: track progress bar, slot kosong susun kata, node terkunci.
  final Color surface200;
  /// Garis pinggir kartu & pilihan jawaban, pembatas.
  final Color line;
  /// Tepi bawah 3D kartu/pilihan; pinggir kontrol saat hover.
  final Color lineStrong;
  /// Teks utama di surface-000/100/200. Juga warna teks Arab pelajaran.
  final Color ink;
  /// Teks sekunder, caption, terjemahan di bawah teks Arab. Lolos 4.5:1 di surface-000 & 100 kedua tema.
  final Color inkMuted;
  /// HANYA ikon non-esensial, placeholder ≥ 18px, dan elemen terkunci. Jangan untuk teks kecil (≈3:1).
  final Color inkSubtle;
  /// Warna Midad — tinta teal. Tombol utama, node aktif, progress, link. Maks satu aksi brand per layar.
  final Color brand;
  /// Tepi bawah 3D tombol brand dan state pressed. Bukan untuk teks di tema gelap (pakai brand-ink).
  final Color brandStrong;
  /// Latar pilihan terpilih, chip info, highlight lembut.
  final Color brandSoft;
  /// Teks/ikon brand di atas brand-soft (≥ 6:1 kedua tema).
  final Color brandInk;
  /// Teks & ikon di atas brand. Jangan pakai putih langsung di tema gelap.
  final Color onBrand;
  /// Hadiah: XP, level naik, mahkota, peti harta. Jangan untuk status error/peringatan.
  final Color gold;
  /// Tepi bawah 3D tombol emas, outline bintang.
  final Color goldStrong;
  /// Latar banner hadiah, kartu XP.
  final Color goldSoft;
  /// Teks di atas gold.
  final Color onGold;
  /// Kurma (Tamr) — mata uang dalam app. Ikon & angka saldo kurma, toko avatar.
  final Color date;
  /// Latar pill saldo kurma, kartu item toko.
  final Color dateSoft;
  /// Fanus (lentera) — streak harian. Fill ikon lentera saja; angka streak pakai lantern-ink.
  final Color lantern;
  /// Latar pill streak, kalender streak.
  final Color lanternSoft;
  /// Angka streak di lantern-soft / surface-100. Ikon lentera tetap pakai lantern.
  final Color lanternInk;
  /// Jawaban benar: tombol Lanjut di sheet benar, centang. Selalu disertai ikon ✓.
  final Color success;
  /// Tepi bawah 3D tombol sukses.
  final Color successStrong;
  /// Latar sheet benar & pilihan benar.
  final Color successSoft;
  /// Teks judul di success-soft (≥ 4.5:1).
  final Color successInk;
  /// Teks di atas success fill (tombol LANJUT).
  final Color onSuccess;
  /// Jawaban salah, nyawa berkurang. Koral, bukan merah keras. Selalu disertai ikon ✕.
  final Color danger;
  /// Tepi bawah 3D tombol di sheet salah.
  final Color dangerStrong;
  /// Latar sheet salah & pilihan salah.
  final Color dangerSoft;
  /// Teks di danger-soft (≥ 4.5:1).
  final Color dangerInk;
  /// Teks di atas danger fill (tombol besar ≥ 16px bold).
  final Color onDanger;
  /// Cincin fokus keyboard 3px, offset 2px. Satu-satunya biru di sistem.
  final Color focus;
  /// Latar gelap di belakang modal/bottom sheet.
  final Color scrim;
  final Edge3d edgeCard;
  final Edge3d edgeBrand;
  final Edge3d edgeGold;
  final Edge3d edgeSuccess;
  final Edge3d edgeDanger;

  static const light = MidadTokens(
    surface000: Color(0xFFFBF6EC),
    surface100: Color(0xFFFFFFFF),
    surface200: Color(0xFFF2EADB),
    line: Color(0xFFE6DCC8),
    lineStrong: Color(0xFFCDBFA5),
    ink: Color(0xFF2A211A),
    inkMuted: Color(0xFF6B5D4F),
    inkSubtle: Color(0xFF9C8D7B),
    brand: Color(0xFF0F766E),
    brandStrong: Color(0xFF0B5A54),
    brandSoft: Color(0xFFD6EFEB),
    brandInk: Color(0xFF0B5A54),
    onBrand: Color(0xFFFFFFFF),
    gold: Color(0xFFE9B949),
    goldStrong: Color(0xFFB5871A),
    goldSoft: Color(0xFFFBEFCC),
    onGold: Color(0xFF3A2A06),
    date: Color(0xFF7C4A2D),
    dateSoft: Color(0xFFF3E3D6),
    lantern: Color(0xFFEF8F24),
    lanternSoft: Color(0xFFFDE8CF),
    lanternInk: Color(0xFF9A4D0A),
    success: Color(0xFF1F7F46),
    successStrong: Color(0xFF155C32),
    successSoft: Color(0xFFDCF3E4),
    successInk: Color(0xFF17603A),
    onSuccess: Color(0xFFFFFFFF),
    danger: Color(0xFFC44530),
    dangerStrong: Color(0xFF8F2F1C),
    dangerSoft: Color(0xFFFDE3DC),
    dangerInk: Color(0xFF962E18),
    onDanger: Color(0xFFFFFFFF),
    focus: Color(0xFF1D4ED8),
    scrim: Color(0x732A211A),
    edgeCard: Edge3d(3, Color(0xFFE6DCC8)),
    edgeBrand: Edge3d(4, Color(0xFF0B5A54)),
    edgeGold: Edge3d(4, Color(0xFFB5871A)),
    edgeSuccess: Edge3d(4, Color(0xFF155C32)),
    edgeDanger: Edge3d(4, Color(0xFF8F2F1C)),
  );

  static const dark = MidadTokens(
    surface000: Color(0xFF101817),
    surface100: Color(0xFF18231F),
    surface200: Color(0xFF22302C),
    line: Color(0xFF33443F),
    lineStrong: Color(0xFF4B5F59),
    ink: Color(0xFFF4EEE4),
    inkMuted: Color(0xFFB5AB9B),
    inkSubtle: Color(0xFF7D8A84),
    brand: Color(0xFF2FB8A6),
    brandStrong: Color(0xFF1F8F81),
    brandSoft: Color(0xFF133C37),
    brandInk: Color(0xFF7FE0D2),
    onBrand: Color(0xFF04201D),
    gold: Color(0xFFF0C55E),
    goldStrong: Color(0xFFC99A2E),
    goldSoft: Color(0xFF3A2F12),
    onGold: Color(0xFF2A1E03),
    date: Color(0xFFD29A70),
    dateSoft: Color(0xFF3A271B),
    lantern: Color(0xFFF6A548),
    lanternSoft: Color(0xFF3D2810),
    lanternInk: Color(0xFFF6A548),
    success: Color(0xFF4CC27B),
    successStrong: Color(0xFF2F9A5A),
    successSoft: Color(0xFF14321F),
    successInk: Color(0xFFA6E8BE),
    onSuccess: Color(0xFF04200F),
    danger: Color(0xFFF07A63),
    dangerStrong: Color(0xFFC4553F),
    dangerSoft: Color(0xFF3D1D16),
    dangerInk: Color(0xFFFFB5A6),
    onDanger: Color(0xFF2A0B05),
    focus: Color(0xFF8AB4FF),
    scrim: Color(0x99000000),
    edgeCard: Edge3d(3, Color(0xFF33443F)),
    edgeBrand: Edge3d(4, Color(0xFF1F8F81)),
    edgeGold: Edge3d(4, Color(0xFFC99A2E)),
    edgeSuccess: Edge3d(4, Color(0xFF2F9A5A)),
    edgeDanger: Edge3d(4, Color(0xFFC4553F)),
  );
}

/// Jarak (px logis).
abstract final class Space {
  static const double s1 = 4;
  static const double s2 = 8;
  static const double s3 = 12;
  static const double s4 = 16;
  static const double s5 = 20;
  static const double s6 = 24;
  static const double s8 = 32;
  static const double s10 = 40;
  static const double s12 = 48;
  static const double s16 = 64;
}

/// Radius sudut (px logis).
abstract final class Radii {
  static const double sm = 8;
  static const double md = 14;
  static const double lg = 20;
  static const double xl = 28;
  static const double pill = 999;
}

/// Ukuran tetap komponen (px logis).
abstract final class Sizes {
  static const double touchMin = 48;
  static const double buttonH = 52;
  static const double nodeSize = 72;
  static const double screenMax = 480;
}

/// Satu gaya dari skala tipografi: keluarga font, ukuran dan tinggi baris (px logis), serta ketebalan.
class TypeStyle {
  const TypeStyle(this.family, this.size, this.lineHeight, this.weight);
  final String family;
  final double size;
  final double lineHeight;
  final int weight;

  /// Tinggi baris sebagai kelipatan ukuran font (`TextStyle.height`).
  double get height => lineHeight / size;
}

/// Skala tipografi design system: UI Arab, Arab pelajaran, terjemahan, dan angka.
abstract final class MidadType {
  /// UI Arab: Layar selebrasi.
  static const display = TypeStyle('ReadexPro', 40, 60, 700);
  /// UI Arab: Judul layar, nama unit di peta.
  static const titleLg = TypeStyle('ReadexPro', 28, 44, 700);
  /// UI Arab: Instruksi soal, judul sheet.
  static const titleMd = TypeStyle('ReadexPro', 22, 36, 700);
  /// UI Arab: Teks utama UI.
  static const bodyLg = TypeStyle('ReadexPro', 18, 30, 500);
  /// UI Arab: Teks umum, deskripsi.
  static const body = TypeStyle('ReadexPro', 16, 28, 500);
  /// UI Arab: Label tombol. Tanpa uppercase/letter-spacing.
  static const label = TypeStyle('ReadexPro', 17, 24, 700);
  /// UI Arab: Meta info. Ukuran minimum teks Arab UI.
  static const caption = TypeStyle('ReadexPro', 14, 22, 600);
  /// UI Arab: Judul layar pendek.
  static const titleSm = TypeStyle('ReadexPro', 24, 36, 700);
  /// Arab Pelajaran: Satu kata di kartu kosakata / soal dengar.
  static const arHero = TypeStyle('NotoNaskhArabic', 56, 96, 700);
  /// Arab Pelajaran: Kalimat soal, teks dialog utama.
  static const arLg = TypeStyle('NotoNaskhArabic', 32, 60, 500);
  /// Arab Pelajaran: Pilihan jawaban, tile susun kata.
  static const arMd = TypeStyle('NotoNaskhArabic', 26, 48, 500);
  /// Arab Pelajaran: Ukuran MINIMUM teks Arab berharakat.
  static const arSm = TypeStyle('NotoNaskhArabic', 22, 40, 500);
  /// Arab Pelajaran: Pilihan jawaban Arab di HP: harakat tetap terbaca.
  static const arChoice = TypeStyle('NotoNaskhArabic', 24, 40, 500);
  /// Terjemahan: Terjemahan di bawah ar-lg / ar-md / title. Warna ink-muted.
  static const trMd = TypeStyle('Nunito', 15, 22, 600);
  /// Terjemahan: Terjemahan di bawah teks UI (body, label, caption).
  static const trSm = TypeStyle('Nunito', 13, 18, 600);
  /// Terjemahan: Angka di StatPill dan skor.
  static const number = TypeStyle('Nunito', 15, 20, 800);
  /// Angka statistik: Angka statistik dan ringkasan.
  static const numLg = TypeStyle('Nunito', 24, 36, 800);
}
