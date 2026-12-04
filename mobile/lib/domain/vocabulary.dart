import 'content.dart';
import 'speech.dart';

/// Pencarian dan saringan Kosakataku, setara app/src/domain/vocabulary.ts.

enum MasteryFilter { all, fresh, learning, mastered }

String _normalizeQuery(String text) {
  final digits = text
      .replaceAllMapped(RegExp('[٠-٩]'), (m) => '${m[0]!.codeUnitAt(0) - 0x660}')
      .replaceAllMapped(RegExp('[۰-۹]'), (m) => '${m[0]!.codeUnitAt(0) - 0x6f0}');
  return normalizeArabic(digits.toLowerCase().replaceAll(RegExp('[-–—/()]'), ' '));
}

/// Kosakata wahdah yang cocok dengan [query] (Arab tanpa harakat, Indonesia, Inggris, atau angka) dan tingkat penguasaan [status].
List<Vocabulary> filterVocabulary(Unit unit, Map<String, int> mastery, String query, MasteryFilter status) {
  final needle = _normalizeQuery(query);
  return unit.words.where((word) {
    final count = mastery[word.idKey] ?? 0;
    final excluded = switch (status) {
      MasteryFilter.fresh => count > 0,
      MasteryFilter.learning => count == 0 || count >= 3,
      MasteryFilter.mastered => count < 3,
      MasteryFilter.all => false,
    };
    if (excluded) return false;
    final symbol = RegExp(r'^\d+$').hasMatch(word.symbol) ? word.symbol : '';
    return needle.isEmpty || [word.text.ar, word.text.id, word.text.en, symbol].any((text) => _normalizeQuery(text).contains(needle));
  }).toList();
}

/// Sesi kosakata (`vocab-1` … `vocab-3`) tempat kata [idKey] diajarkan.
String? vocabularySessionId(Unit unit, String idKey) {
  final index = unit.words.indexWhere((w) => w.idKey == idKey);
  return index < 0 ? null : 'vocab-${index ~/ (unit.words.length / 3).ceil() + 1}';
}
