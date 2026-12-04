import 'dart:convert';

import 'package:flutter/services.dart' show AssetManifest, rootBundle;

import 'localized.dart';
import 'mascot.dart';

/// Materi Midad: wahdah, aktivitas, dan bank soal (setara app/src/domain/content.ts).
///
/// Semuanya dibaca dari `assets/content/lessons.json`, yang dibuat scripts/sync-mobile.mjs dengan menjalankan
/// `SHAHARIL_UNITS`, `activities()`, dan `questions()` versi web. Jadi ID soal, urutan acak, dan pilihan jawaban
/// sama persis dengan web, dan profil bisa dipindah antara keduanya.

String activityKey(int unitId, String activityId) => 'u$unitId:$activityId';

List<Map<String, dynamic>> _list(Object? value) => (value as List? ?? const []).cast<Map<String, dynamic>>();
List<String>? _strings(Object? value) => (value as List?)?.cast<String>();
Localized? _localized(Object? value) => value == null ? null : Localized.fromJson(value);

/// Satu kosakata. `idKey` dipakai untuk progres (mastery), `audioKey` untuk rekaman (mis. `w01/v05`).
class Vocabulary {
  const Vocabulary({required this.text, required this.idKey, required this.symbol, this.audioKey});
  final Localized text;
  final String idKey;
  final String symbol;
  final String? audioKey;

  factory Vocabulary.fromJson(Map<String, dynamic> j) =>
      Vocabulary(text: Localized.fromJson(j), idKey: j['idKey'] as String, symbol: j['symbol'] as String? ?? 'book', audioKey: j['audioKey'] as String?);
}

class SentencePattern {
  const SentencePattern({required this.words, required this.translation});
  final List<String> words;
  final Localized translation;
}

class DialogueLine {
  const DialogueLine({required this.text, this.speaker, this.audioKey});
  final Localized text;
  final String? speaker;
  final String? audioKey;
}

/// Bacaan berbentuk pesan (dengan penerima) atau monolog.
class ReadingContent {
  const ReadingContent({required this.isMessage, required this.speaker, this.recipient, required this.lines});
  final bool isMessage;
  final Localized speaker;
  final Localized? recipient;
  final List<Localized> lines;

  factory ReadingContent.fromJson(Map<String, dynamic> j) => ReadingContent(
        isMessage: j['kind'] == 'message',
        speaker: Localized.fromJson(j['speaker']),
        recipient: _localized(j['recipient']),
        lines: [for (final line in j['lines'] as List) Localized.fromJson(line)],
      );
}

enum ActivityKind { vocabulary, pattern, dialogue, reading, practice, quiz }

/// Satu langkah wahdah: tiga sesi kosakata, pola, percakapan, bacaan, latihan, dan kuis.
class Activity {
  const Activity({required this.id, required this.kind, required this.title, this.session, this.words = const []});
  final String id;
  final ActivityKind kind;
  final Localized title;
  final int? session;
  final List<Vocabulary> words;

  factory Activity.fromJson(Map<String, dynamic> j) => Activity(
        id: j['id'] as String,
        kind: ActivityKind.values.byName(j['kind'] as String),
        title: Localized.fromJson(j['title']),
        session: j['session'] as int?,
        words: [for (final w in _list(j['words'])) Vocabulary.fromJson(w)],
      );
}

class Unit {
  const Unit({
    required this.id,
    required this.title,
    required this.subtitle,
    required this.words,
    required this.patterns,
    required this.dialogue,
    required this.reading,
    required this.readingContent,
    required this.readingClips,
    required this.activities,
  });

  final int id;
  final Localized title;

  /// Tujuan belajar (can-do) wahdah.
  final Localized subtitle;
  final List<Vocabulary> words;
  final List<SentencePattern> patterns;
  final List<DialogueLine> dialogue;

  /// Seluruh bacaan sebagai satu teks bernomor.
  final Localized reading;
  final ReadingContent? readingContent;

  /// Kunci rekaman per kalimat bacaan (`w01/r01` ...), urut sama dengan kalimatnya.
  final List<String> readingClips;
  final List<Activity> activities;

  Activity? activity(String id) => activities.where((a) => a.id == id).firstOrNull;

  factory Unit.fromJson(Map<String, dynamic> j) => Unit(
        id: j['id'] as int,
        title: Localized.fromJson(j['title']),
        subtitle: Localized.fromJson(j['subtitle']),
        words: [for (final w in _list(j['words'])) Vocabulary.fromJson(w)],
        patterns: [
          for (final p in _list(j['patterns'])) SentencePattern(words: _strings(p['words'])!, translation: Localized.fromJson(p['translation'])),
        ],
        dialogue: [
          for (final d in _list(j['dialogue'])) DialogueLine(text: Localized.fromJson(d), speaker: d['speaker'] as String?, audioKey: d['audioKey'] as String?),
        ],
        reading: Localized.fromJson(j['reading']),
        readingContent: j['readingContent'] == null ? null : ReadingContent.fromJson((j['readingContent'] as Map).cast<String, dynamic>()),
        readingClips: _strings(j['readingClips']) ?? const [],
        activities: [for (final a in _list(j['activities'])) Activity.fromJson(a)],
      );
}

/// Pilihan jawaban. `lang` adalah `ar`, `id`, atau `en`.
class Choice {
  const Choice({required this.id, required this.text, required this.lang});
  final String id;
  final String text;
  final String lang;
}

enum QuestionKind { study, choice, order, speak, listen }

/// Satu soal, dengan bentuk yang sama seperti `Question` di app/src/domain/types.ts.
class Question {
  const Question({
    required this.id,
    required this.kind,
    required this.prompt,
    this.text,
    this.word,
    this.speaker,
    this.scene,
    this.audioKey,
    this.choices = const [],
    this.answer,
    this.words,
    this.orderAlternatives,
    this.meaningTest = false,
    this.reading,
    this.readingContent,
    this.readingClips,
    this.meaningChoices,
  });

  final String id;
  final QuestionKind kind;
  final Localized prompt;
  final Localized? text;
  final Vocabulary? word;
  final String? speaker;
  final Localized? scene;
  final String? audioKey;
  final List<Choice> choices;
  final String? answer;

  /// Kata yang disusun (soal `order`), dalam urutan benar.
  final List<String>? words;
  final List<String>? orderAlternatives;

  /// Soal menguji arti, jadi terjemahan dikunci.
  final bool meaningTest;
  final Localized? reading;
  final ReadingContent? readingContent;
  final List<String>? readingClips;

  /// Soal dengar: pilihan berupa arti, dipakai bila audio tidak tersedia (lihat [listenFallback]).
  final List<Choice>? meaningChoices;

  static const _meaningPrompt = Localized('مَا مَعْنَى هَذِهِ الْكَلِمَةِ؟', 'Apa arti kata atau ungkapan ini?', 'What does this word or expression mean?');

  /// Soal dengar tanpa audio diganti soal arti, agar tulisan Arab jawabannya tidak tampil (setara `listenFallback` di content.ts).
  /// Bank soal dari versi web lama belum punya [meaningChoices]; soal itu dibiarkan.
  Question listenFallback(bool audioAvailable) {
    if (kind != QuestionKind.listen || audioAvailable || meaningChoices == null) return this;
    return Question(
      id: id, kind: QuestionKind.choice, prompt: _meaningPrompt, text: text, word: word, audioKey: audioKey, //
      choices: meaningChoices!, answer: answer, meaningTest: true,
    );
  }

  factory Question.fromJson(Map<String, dynamic> j) => Question(
        id: j['id'] as String,
        kind: QuestionKind.values.byName(j['kind'] as String),
        prompt: Localized.fromJson(j['prompt']),
        text: _localized(j['text']),
        word: j['word'] == null ? null : Vocabulary.fromJson((j['word'] as Map).cast<String, dynamic>()),
        speaker: j['speaker'] as String?,
        scene: _localized(j['scene']),
        audioKey: j['audioKey'] as String?,
        choices: [
          for (final c in _list(j['choices'])) Choice(id: c['id'] as String, text: c['text'] as String, lang: c['lang'] as String),
        ],
        answer: j['answer'] as String?,
        words: _strings(j['words']),
        orderAlternatives: _strings(j['orderAlternatives']),
        meaningTest: j['meaningTest'] == true,
        reading: _localized(j['reading']),
        readingContent: j['readingContent'] == null ? null : ReadingContent.fromJson((j['readingContent'] as Map).cast<String, dynamic>()),
        readingClips: _strings(j['readingClips']),
        meaningChoices: j['meaningChoices'] == null
            ? null
            : [for (final c in _list(j['meaningChoices'])) Choice(id: c['id'] as String, text: c['text'] as String, lang: c['lang'] as String)],
      );
}

/// Asal sebuah soal, dipakai ulangan untuk menemukan soal dari ID-nya.
class QuestionSource {
  const QuestionSource({required this.unitId, required this.activityKind, required this.question});
  final int unitId;
  final ActivityKind activityKind;
  final Question question;
}

/// Satu etape rute Rihlah (design-system/assets/rihlah/routes.json): wilayah, kendaraan, dan pelabuhan per wahdah.
class RouteLeg {
  const RouteLeg({required this.region, required this.vehicle, required this.ports});
  final Localized region;
  final String vehicle;
  final List<String> ports;

  factory RouteLeg.fromJson(Map<String, dynamic> j) =>
      RouteLeg(region: Localized.fromJson(j['region']), vehicle: j['vehicle'] as String, ports: _strings(j['ports']) ?? const []);
}

/// Ilustrasi kosakata dari sceneMap.json: latar adegan dan cara maskot ditempatkan (`solo`, `duo`, `pojok`, `none`).
class SceneDef {
  const SceneDef({required this.scene, required this.mode, this.emote, this.emoji, this.friendFemale = false});
  final String scene;
  final String mode;
  final String? emote;
  final String? emoji;
  final bool friendFemale;

  factory SceneDef.fromJson(Map<String, dynamic> j) => SceneDef(
        scene: j['scene'] as String,
        mode: j['mode'] as String,
        emote: j['emote'] as String?,
        emoji: j['emoji'] as String?,
        friendFemale: j['friendFemale'] == true,
      );
}

Map<String, String> _strings2(Object? v) => (v as Map).map((k, v) => MapEntry(k as String, v as String));

/// Satu langkah tur penggunaan: elemen yang disorot (opsional) serta judul dan isi dalam bahasa terjemahan.
class TourStep {
  const TourStep({this.target, this.optional = false, required this.title, required this.body});
  final String? target;

  /// Dilewati bila elemennya tidak ada di layar.
  final bool optional;
  final Map<String, String> title;
  final Map<String, String> body;

  factory TourStep.fromJson(Map<String, dynamic> j) => TourStep(
        target: j['target'] as String?,
        optional: j['optional'] == true,
        title: _strings2(j['title']),
        body: _strings2(j['body']),
      );
}

/// Penjelasan satu item statistik (itemInfo.json): nama, kegunaan, dan cara mendapatkannya.
class ItemText {
  const ItemText({required this.name, required this.use, required this.get});
  final Localized name;
  final Localized use;
  final Localized get;
}

/// Teks bersama dari JSON domain web yang tidak termasuk materi pelajaran.
class AppTexts {
  AppTexts._(Map<String, dynamic> companion, Map<String, dynamic> items, Map<String, dynamic> wardrobe, Map<String, dynamic> levelUp)
      : companion = {
          for (final MapEntry(:key, :value) in companion.entries)
            if (value is List) key: [for (final t in value) Localized.fromJson(t)],
        },
        items = {
          for (final MapEntry(:key, :value) in items.entries)
            if (value is Map && value['name'] != null)
              key: ItemText(name: Localized.fromJson(value['name']), use: Localized.fromJson(value['use']), get: Localized.fromJson(value['get'])),
        },
        _wardrobe = {
          for (final MapEntry(:key, :value) in wardrobe.entries)
            if (value is Map) key: (value).map((k, v) => MapEntry(k as String, Localized.fromJson(v))),
        },
        levelUpBanner = Localized.fromJson(levelUp['banner']);

  /// Balon teman belajar per jenis: `tip`, `motivasi`, `mahfuzhat`.
  final Map<String, List<Localized>> companion;

  /// Penjelasan item: `xp`, `dates`, `streak`, `hint`, `mastery`.
  final Map<String, ItemText> items;
  final Map<String, Map<String, Localized>> _wardrobe;

  /// Spanduk naik level dengan penanda `{port}`.
  final Localized levelUpBanner;

  /// Terjemahan istilah lemari (wardrobeTr.json), grup `names`, `animals`, `slots`, atau `ui`. Tanpa teks Arab.
  Localized? wardrobe(String group, String key) => _wardrobe[group]?[key];
}

/// Teks Arab antarmuka tanpa harakat dan tatweel, untuk mencari terjemahan di ui.json (setara `normalizeUiArabic`).
String normalizeUiArabic(String text) =>
    text.replaceAll(RegExp('[\u064b-\u065f\u0670\u0640]'), '').replaceAll(RegExp(r'\s+'), ' ').trim();

class Content {
  Content._(this.units, this._banks, this._ui, this.route, this.curriculumTitles, this._recordings, this._scenes, this.speechMessages, this.readingLabels, this.mascot, this.texts, this._placement, this.tours, this.tourLabels) {
    for (final language in Language.values) {
      _sources[language] = {
        for (final unit in units)
          for (final activity in unit.activities)
            for (final q in questions(unit, activity, language)) q.id: QuestionSource(unitId: unit.id, activityKind: activity.kind, question: q),
      };
    }
  }

  final List<Unit> units;
  final Map<Language, Map<String, List<Question>>> _banks;
  final Map<Language, Map<String, QuestionSource>> _sources = {};
  final Map<String, Localized> _ui;

  /// Rute Indonesia (routes.json `routes.id`), etape demi etape.
  final List<RouteLeg> route;

  /// Judul Arab setiap wahdah di kurikulum (curriculum.json), termasuk yang belum tersedia.
  final List<String> curriculumTitles;

  /// Kunci rekaman MP3 yang ada di aset (`w01/v05`, `placement/t01`, ...).
  final Set<String> _recordings;
  final Map<String, SceneDef> _scenes;

  /// Pesan pengenalan suara dari speechErrors.json, berkunci `not_allowed`, `no_speech`, ..., `note`, `skip_prominent`.
  final Map<String, Localized> speechMessages;

  /// Label tombol dengar bacaan dari readingAudioLabels.json (`listen`, `listenAria`, `stop`, `error`).
  final Map<String, Localized> readingLabels;

  /// Lapisan gambar maskot dan kendaraan (mascot.json dari mascot.js dan vehicles.js).
  final MascotArt mascot;

  /// Teks bersama dari JSON domain web: companionTexts, itemInfo, wardrobeTr, levelup-strings.
  final AppTexts texts;

  final Map<Language, Map<int, List<Question>>> _placement;

  /// Tur penggunaan per halaman (tours.ts), berkunci ID tur (`home`, `unit`, `lesson`, ...).
  final Map<String, List<TourStep>> tours;

  /// Label tombol tur per bahasa: `next`, `back`, `skip`, `done`, `of`, `dialog`.
  final Map<Language, Map<String, String>> tourLabels;

  /// Soal tes penempatan tingkat [level] (1 = A1, 2 = A2), dari `placementQuestions` di placement.ts.
  List<Question> placement(int level, Language language) => _placement[language]?[level] ?? const [];

  /// Lulus satu tingkat tes penempatan: minimal 70% benar (setara `passesPlacement`).
  static bool passesPlacement(int score, int total) => total > 0 && score / total >= .7;

  /// Path aset rekaman untuk [key], atau null bila belum direkam (mis. Wahdah 3).
  String? recording(String? key) => key != null && _recordings.contains(key) ? 'assets/content/audio/$key.mp3' : null;

  /// Ilustrasi kosakata untuk rekaman `w01/v05` (kunci adegan `w1-v05`), setara `sceneFor` di app/src/domain/scenes.ts.
  SceneDef? sceneFor(String? audioKey) {
    final m = audioKey == null ? null : RegExp(r'^w0*(\d+)/(v\d+)$').firstMatch(audioKey);
    return m == null ? null : _scenes['w${m[1]}-${m[2]}'];
  }

  late final Set<String> wordKeys = {for (final u in units) for (final w in u.words) w.idKey};
  late final Set<String> activityKeys = {for (final u in units) for (final a in u.activities) activityKey(u.id, a.id)};

  Unit? unit(int id) => units.where((u) => u.id == id).firstOrNull;

  /// Bank soal satu aktivitas, dengan pilihan jawaban dalam bahasa terjemahan [language].
  List<Question> questions(Unit unit, Activity activity, Language language) => _banks[language]![activityKey(unit.id, activity.id)] ?? const [];

  QuestionSource? source(String questionId, Language language) => _sources[language]![questionId];

  /// Terjemahan teks antarmuka dari app/src/i18n/ui.json (setara `translatedUi`); null bila belum ada.
  Localized? translatedUi(String text) {
    final entry = _ui[normalizeUiArabic(text)];
    return entry == null ? null : Localized(text, entry.id, entry.en);
  }

  static Future<Content> load() async {
    final data = jsonDecode(await rootBundle.loadString('assets/content/lessons.json')) as Map<String, dynamic>;
    final banks = <Language, Map<String, List<Question>>>{
      for (final language in Language.values)
        language: ((data['questions'] as Map)[language.name] as Map).map(
          (key, value) => MapEntry(key as String, [for (final q in _list(value)) Question.fromJson(q)]),
        ),
    };
    Future<Map<String, dynamic>> json(String name) async => jsonDecode(await rootBundle.loadString('assets/content/$name')) as Map<String, dynamic>;
    final ui = await json('ui.json'), routes = await json('routes.json'), curriculum = await json('curriculum.json'), scenes = await json('sceneMap.json'), speech = await json('speechErrors.json'), reading = await json('readingAudioLabels.json');
    final art = await json('mascot.json'), companion = await json('companionTexts.json'), items = await json('itemInfo.json');
    final wardrobe = await json('wardrobeTr.json'), levelUp = await json('levelup-strings.json'), tours = await json('tours.json');
    final manifest = await AssetManifest.loadFromAssetBundle(rootBundle);
    final audio = RegExp(r'^assets/content/audio/(.+)\.mp3$');
    return Content._(
      [for (final u in _list(data['units'])) Unit.fromJson(u)],
      banks,
      {for (final MapEntry(:key, :value) in ui.entries) normalizeUiArabic(key): Localized.fromJson(value)},
      [for (final leg in _list((routes['routes'] as Map)['id'])) RouteLeg.fromJson(leg)],
      [for (final w in _list(curriculum['wahdah'])) w['title'] as String],
      {for (final path in manifest.listAssets()) ?audio.firstMatch(path)?.group(1)},
      ((scenes['items'] as Map).cast<String, dynamic>()).map((k, v) => MapEntry(k, SceneDef.fromJson((v as Map).cast<String, dynamic>()))),
      {for (final MapEntry(:key, :value) in speech.entries) if (value is Map) key: Localized.fromJson(value)},
      {for (final MapEntry(:key, :value) in reading.entries) if (value is Map) key: Localized.fromJson(value)},
      MascotArt(art),
      AppTexts._(companion, items, wardrobe, levelUp),
      {
        for (final language in Language.values)
          language: ((data['placement'] as Map? ?? const {})[language.name] as Map? ?? const {}).map(
            (level, list) => MapEntry(int.parse(level as String), [for (final q in _list(list)) Question.fromJson(q)]),
          ),
      },
      (tours['tours'] as Map).map((id, steps) => MapEntry(id as String, [for (final s in _list(steps)) TourStep.fromJson(s)])),
      {for (final language in Language.values) language: _strings2((tours['labels'] as Map)[language.name])},
    );
  }
}
