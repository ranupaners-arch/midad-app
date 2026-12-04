import 'dart:math' as math;

/// Pencocokan ucapan dengan teks target, setara app/src/domain/speech.ts.

final _diacritics = RegExp('[\u064b-\u065f\u0670\u06d6-\u06ed\u0640]');
final _alef = RegExp('[أإآٱ]');
final _nonWord = RegExp(r'[^\p{L}\p{N}\s]', unicode: true);
final _spaces = RegExp(r'\s+');

/// Teks Arab tanpa harakat, tatweel, dan tanda baca; alif, ya, dan ta marbutah diseragamkan.
/// Versi web juga menjalankan normalisasi Unicode NFKC; hasil pengenal suara Android sudah berbentuk huruf dasar,
/// jadi langkah itu tidak diperlukan di sini.
String normalizeArabic(String text) =>
    text.replaceAll(_diacritics, '').replaceAll(_alef, 'ا').replaceAll('ى', 'ي').replaceAll('ة', 'ه').replaceAll(_nonWord, '').replaceAll(_spaces, ' ').trim();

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

/// Hasil pencocokan: lulus bila minimal 80% kata cocok dan kata penyangkal tidak hilang.
class SpeechMatch {
  const SpeechMatch({required this.passed, required this.ratio, required this.missed});
  final bool passed;
  final double ratio;

  /// Kata target yang tidak terucap dengan cukup mirip.
  final List<String> missed;
}

SpeechMatch matchSpeech(String target, String transcript) {
  List<String> words(String s) => normalizeArabic(s).split(' ').where((w) => w.isNotEmpty).toList();
  final expected = words(target), actual = words(transcript);
  final missed = [
    for (final (i, word) in expected.indexed)
      if (_distance(word, i < actual.length ? actual[i] : '') > (word.length * .2).floor()) word,
  ];
  final ratio = expected.isEmpty ? 0.0 : (expected.length - missed.length) / math.max(expected.length, actual.length);
  final criticalMissing = expected.any((w) => const ['لا', 'لم', 'ليس', 'ما'].contains(w) && !actual.contains(w));
  return SpeechMatch(passed: ratio >= .8 && !criticalMissing, ratio: ratio, missed: missed);
}
