import 'dart:math' as math;

/// Pencocokan ucapan dengan teks target, setara app/src/domain/speech.ts.
///
/// Aturan (harus sama dengan web, termasuk kasus uji di app/src/domain/speechCases.json):
/// 1. Teks dinormalkan: tanpa harakat dan tanda baca, alif/ya/ta marbutah diseragamkan.
/// 2. Kata bilangan dan angka diubah menjadi token angka yang sama («عِشْرُونَ» dan «20» → `20`, «اثْنَا عَشَرَ» dan «12» → `2 10`).
/// 3. Kata disejajarkan berurutan (LCS dengan kecocokan longgar), jadi satu kata tambahan atau hilang tidak merusak kata lain.
/// 4. Kata ≥ 3 huruf boleh beda maks(1, ⌊panjang × 0,25⌋) huruf; kata 1–2 huruf dan angka harus sama persis.
/// 5. Lulus bila ≥ 80% kata target cocok, transkrip tidak jauh lebih panjang, dan kata penyangkal tidak hilang.
/// 6. Beberapa kemungkinan transkrip dari pengenal suara diperiksa semua; satu yang lulus sudah cukup.

final _diacritics = RegExp('[\u064b-\u065f\u0670\u06d6-\u06ed\u0640]');
final _alef = RegExp('[أإآٱ]');
final _nonWord = RegExp(r'[^\p{L}\p{N}\s]', unicode: true);
final _spaces = RegExp(r'\s+');

/// Teks Arab tanpa harakat, tatweel, dan tanda baca; alif, ya, dan ta marbutah diseragamkan.
/// Versi web juga menjalankan normalisasi Unicode NFKC; hasil pengenal suara Android sudah berbentuk huruf dasar,
/// jadi langkah itu tidak diperlukan di sini.
String normalizeArabic(String text) => text
    .replaceAll(_diacritics, '')
    .replaceAll(_alef, 'ا')
    .replaceAll('ى', 'ي')
    .replaceAll('ة', 'ه')
    .replaceAll(_nonWord, '')
    .replaceAll(_spaces, ' ')
    .trim();

/// Kata bilangan (sudah dinormalkan) → nilainya.
const _numberWords = {
  'صفر': 0,
  'واحد': 1, 'واحده': 1, 'احد': 1, 'احدي': 1, //
  'اثنان': 2, 'اثنين': 2, 'اثنتان': 2, 'اثنتين': 2, 'اثنا': 2, 'اثنتا': 2,
  'ثلاث': 3, 'ثلاثه': 3, 'اربع': 4, 'اربعه': 4, 'خمس': 5, 'خمسه': 5, 'ست': 6, 'سته': 6,
  'سبع': 7, 'سبعه': 7, 'ثمان': 8, 'ثماني': 8, 'ثمانيه': 8, 'تسع': 9, 'تسعه': 9, 'عشر': 10, 'عشره': 10,
  'عشرون': 20, 'عشرين': 20, 'ثلاثون': 30, 'ثلاثين': 30, 'اربعون': 40, 'اربعين': 40, 'خمسون': 50, 'خمسين': 50,
  'ستون': 60, 'ستين': 60, 'سبعون': 70, 'سبعين': 70, 'ثمانون': 80, 'ثمانين': 80, 'تسعون': 90, 'تسعين': 90,
  'مائه': 100, 'مئه': 100,
};

/// Angka → token dengan urutan ucapan Arab: 0–10 apa adanya, 11–19 «satuan 10», puluhan tak bulat «satuan puluhan».
List<String> _numberTokens(int n) {
  if (n <= 10 || n >= 100) return ['$n'];
  if (n < 20) return ['${n - 10}', '10'];
  final units = n % 10, tens = n - units;
  return units == 0 ? ['$tens'] : ['$units', '$tens'];
}

final _arabicIndic = RegExp('[٠-٩]');
final _digits = RegExp(r'^\d+$');

/// Token pembanding untuk satu teks: kata dinormalkan, kata bilangan dan angka menjadi token angka.
List<String> speechTokens(String text) {
  final out = <String>[];
  final plain = normalizeArabic(text).replaceAllMapped(_arabicIndic, (m) => '${m[0]!.codeUnitAt(0) - 0x660}');
  for (final word in plain.split(' ')) {
    if (word.isEmpty) continue;
    if (_digits.hasMatch(word)) {
      out.addAll(_numberTokens(int.parse(word)));
      continue;
    }
    final number = _numberWords[word] ?? (word.startsWith('و') ? _numberWords[word.substring(1)] : null);
    out.add(number != null ? '$number' : word);
  }
  return out;
}

int _distance(String a, String b) {
  var row = List<int>.generate(b.length + 1, (i) => i);
  for (var i = 1; i <= a.length; i++) {
    final next = [i];
    for (var j = 1; j <= b.length; j++) {
      next.add(math.min(math.min(next[j - 1] + 1, row[j] + 1), row[j - 1] + (a[i - 1] == b[j - 1] ? 0 : 1)));
    }
    row = next;
  }
  return row[b.length];
}

bool _numeric(String s) => _digits.hasMatch(s);

/// Kata yang diucapkan dianggap sama dengan kata target.
bool _similar(String expected, String actual) {
  if (expected == actual) return true;
  if (_numeric(expected) || _numeric(actual) || expected.length <= 2) return false;
  return _distance(expected, actual) <= math.max(1, (expected.length * .25).floor());
}

const _negations = ['لا', 'لم', 'ليس', 'ما'];

/// Hasil pencocokan: lulus bila minimal 80% kata cocok dan kata penyangkal tidak hilang.
class SpeechMatch {
  const SpeechMatch({required this.passed, required this.ratio, required this.missed});
  final bool passed;
  final double ratio;

  /// Kata target (sudah dinormalkan) yang tidak terucap dengan cukup mirip.
  final List<String> missed;
}

SpeechMatch _matchOne(List<String> expected, String transcript) {
  final actual = speechTokens(transcript), n = expected.length, m = actual.length;
  if (n == 0) return const SpeechMatch(passed: false, ratio: 0, missed: []);
  // LCS dengan kecocokan longgar: lcs[i][j] untuk expected[i..] dan actual[j..].
  final lcs = List.generate(n + 1, (_) => List<int>.filled(m + 1, 0));
  for (var i = n - 1; i >= 0; i--) {
    for (var j = m - 1; j >= 0; j--) {
      lcs[i][j] = _similar(expected[i], actual[j]) ? lcs[i + 1][j + 1] + 1 : math.max(lcs[i + 1][j], lcs[i][j + 1]);
    }
  }
  final missed = <String>[];
  var i = 0, j = 0;
  while (i < n) {
    if (j < m && _similar(expected[i], actual[j]) && lcs[i][j] == lcs[i + 1][j + 1] + 1) {
      i++;
      j++;
    } else if (j < m && lcs[i][j + 1] >= lcs[i + 1][j]) {
      j++;
    } else {
      missed.add(expected[i]);
      i++;
    }
  }
  final ratio = lcs[0][0] / n;
  final tooLong = m > n + math.max(2, (n / 2).ceil());
  final criticalMissing = expected.any((w) => _negations.contains(w) && !actual.contains(w));
  return SpeechMatch(passed: ratio >= .8 && !tooLong && !criticalMissing, ratio: ratio, missed: missed);
}

/// Mencocokkan [target] dengan satu atau beberapa kemungkinan [transcripts] (urut dari yang paling yakin).
/// Lulus bila salah satunya lulus; selain itu dikembalikan hasil dengan rasio tertinggi (yang pertama bila sama).
SpeechMatch matchSpeech(String target, List<String> transcripts) {
  final expected = speechTokens(target);
  SpeechMatch? best;
  for (final t in transcripts) {
    final r = _matchOne(expected, t);
    if (r.passed) return r;
    if (best == null || r.ratio > best.ratio) best = r;
  }
  return best ?? SpeechMatch(passed: false, ratio: 0, missed: expected);
}
