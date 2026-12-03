import 'dart:convert';

import 'package:flutter/services.dart' show rootBundle;

import 'localized.dart';

/// Satu kosakata. `idKey` dan `audioKey` sama dengan versi web agar progres dan audio cocok.
class Vocabulary {
  const Vocabulary({required this.text, required this.idKey, required this.audioKey, required this.symbol});
  final Localized text;
  final String idKey;
  final String audioKey;
  final String symbol;
}

class SentencePattern {
  const SentencePattern({required this.words, required this.translation});
  final List<String> words;
  final Localized translation;
}

class DialogueLine {
  const DialogueLine({required this.text, required this.speaker, required this.audioKey});
  final Localized text;
  final String? speaker;
  final String audioKey;
}

class ReadingContent {
  const ReadingContent({required this.isMessage, required this.speaker, required this.recipient, required this.lines, required this.clips});
  final bool isMessage;
  final Localized speaker;
  final Localized? recipient;
  final List<Localized> lines;
  final List<String> clips;
}

/// Satu wahdah dari materi Shaharil (setara `SHAHARIL_UNITS` di app/src/domain/content.ts).
class Unit {
  const Unit({required this.id, required this.title, required this.canDo, required this.words, required this.patterns, required this.dialogue, required this.reading, required this.raw});
  final int id;
  final Localized title;
  final Localized canDo;
  final List<Vocabulary> words;
  final List<SentencePattern> patterns;
  final List<DialogueLine> dialogue;
  final ReadingContent reading;

  /// Data asli wahdah (soal bacaan dan kuis) untuk tahap pelajaran berikutnya.
  final Map<String, dynamic> raw;
}

/// Memuat materi dari `assets/content/shaharil.json` (disalin dari app/ oleh scripts/sync-mobile.mjs).
Future<List<Unit>> loadUnits() async {
  final data = jsonDecode(await rootBundle.loadString('assets/content/shaharil.json')) as List<dynamic>;
  return data.cast<Map<String, dynamic>>().map(_unitFrom).toList(growable: false);
}

Unit _unitFrom(Map<String, dynamic> source) {
  final n = source['wahdah'] as int;
  final folder = 'w${n.toString().padLeft(2, '0')}';
  List<Map<String, dynamic>> list(Object? value) => (value as List? ?? const []).cast<Map<String, dynamic>>();
  final canDo = (source['canDo'] as Map).cast<String, dynamic>();
  final qiraah = (source['qiraah'] as Map).cast<String, dynamic>();
  final presentation = (qiraah['presentation'] as Map).cast<String, dynamic>();
  final sentences = list(qiraah['sentences']);
  return Unit(
    id: n,
    title: Localized.fromContent((source['title'] as Map).cast<String, dynamic>()),
    canDo: Localized('', canDo['id'] as String? ?? '', canDo['en'] as String? ?? ''),
    words: [
      for (final w in list(source['vocab']))
        Vocabulary(
          text: Localized.fromContent(w),
          idKey: 'u$n-s-${w['id']}',
          audioKey: '$folder/${w['id']}',
          // Angka ditampilkan sebagai simbol (mis. "(3)"); ilustrasi adegan lain menyusul bersama aset gambar.
          symbol: RegExp(r'\((\d+)\)').firstMatch(w['digit'] as String? ?? '')?.group(1) ?? 'book',
        ),
    ],
    patterns: [
      for (final p in list(source['patterns']))
        SentencePattern(words: (p['ar'] as String).split(' '), translation: Localized.fromContent(p)),
    ],
    dialogue: [
      for (final d in list(source['dialogue']))
        DialogueLine(text: Localized.fromContent(d), speaker: d['speaker'] as String?, audioKey: '$folder/${d['id']}'),
    ],
    reading: ReadingContent(
      isMessage: presentation['kind'] == 'message',
      speaker: Localized.fromContent((presentation['speaker'] as Map).cast<String, dynamic>()),
      recipient: presentation['recipient'] == null ? null : Localized.fromContent((presentation['recipient'] as Map).cast<String, dynamic>()),
      lines: [for (final s in sentences) Localized.fromContent(s)],
      clips: [for (var i = 0; i < sentences.length; i++) '$folder/r${(i + 1).toString().padLeft(2, '0')}'],
    ),
    raw: source,
  );
}
