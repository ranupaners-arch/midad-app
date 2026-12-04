import 'content.dart';
import 'localized.dart';

/// Hari lokal "YYYY-MM-DD", sama dengan `localDay` di app/src/domain/calendar.ts.
String localDay([DateTime? now]) {
  final d = now ?? DateTime.now();
  String two(int n) => n.toString().padLeft(2, '0');
  return '${d.year}-${two(d.month)}-${two(d.day)}';
}

/// Nomor hari sejak 1970-01-01 (UTC), untuk menghitung hari berturut-turut.
int dayNumber(String day) {
  final p = day.split('-').map(int.parse).toList();
  return DateTime.utc(p[0], p[1], p[2]).millisecondsSinceEpoch ~/ Duration.millisecondsPerDay;
}

bool validDay(Object? day) {
  if (day is! String || !RegExp(r'^\d{4}-\d{2}-\d{2}$').hasMatch(day)) return false;
  final p = day.split('-').map(int.parse).toList();
  final d = DateTime.utc(p[0], p[1], p[2]);
  return d.year == p[0] && d.month == p[1] && d.day == p[2];
}

int _int(Object? n, [int max = 1000000]) => n is num && n.isFinite ? n.floor().clamp(0, max) : 0;
List<Object?> _array(Object? value) => value is List ? value : const [];
List<String> _strings(Object? value) => _array(value).whereType<String>().toSet().toList();
Map<String, dynamic> _record(Object? value) => value is Map ? value.cast<String, dynamic>() : <String, dynamic>{};

/// Penanda "tidak diubah" untuk field yang boleh bernilai null di `copyWith`.
const _keep = Object();

enum ThemePreference {
  system,
  light,
  dark;

  static ThemePreference parse(Object? value) => value == 'light' ? light : value == 'dark' ? dark : system;
}

class Answer {
  const Answer({required this.questionId, required this.correct, required this.skipped, required this.hinted, this.wordId});
  final String questionId;
  final bool correct;
  final bool skipped;
  final bool hinted;
  final String? wordId;

  Map<String, dynamic> toJson() => {
        'questionId': questionId,
        'correct': correct,
        'skipped': skipped,
        'hinted': hinted,
        if (wordId != null) 'wordId': wordId,
      };
}

/// Pelajaran yang sedang atau pernah dikerjakan: posisi soal dan jawaban sejauh ini.
class Session {
  const Session({required this.unitId, required this.activityId, this.questionVersion = 2, this.cursor = 0, this.answers = const [], this.hintAt});
  final int unitId;
  final String activityId;
  final int questionVersion;
  final int cursor;
  final List<Answer> answers;

  /// Posisi soal yang petunjuknya sudah dibuka.
  final int? hintAt;

  Session copyWith({int? cursor, List<Answer>? answers, Object? hintAt = _keep}) => Session(
        unitId: unitId,
        activityId: activityId,
        questionVersion: questionVersion,
        cursor: cursor ?? this.cursor,
        answers: answers ?? this.answers,
        hintAt: identical(hintAt, _keep) ? this.hintAt : hintAt as int?,
      );

  Map<String, dynamic> toJson() => {
        'unitId': unitId,
        'activityId': activityId,
        'questionVersion': questionVersion,
        'cursor': cursor,
        'answers': [for (final a in answers) a.toJson()],
        'hintAt': hintAt,
      };
}

/// Soal yang perlu diulang. `reason`: `incorrect` atau `speech-skipped`.
class ReviewEntry {
  const ReviewEntry({required this.reason, required this.failures, required this.lastAttemptDay});
  final String reason;
  final int failures;
  final String lastAttemptDay;

  Map<String, dynamic> toJson() => {'reason': reason, 'failures': failures, 'lastAttemptDay': lastAttemptDay};
}

class ReviewSession {
  const ReviewSession({required this.questionIds, this.cursor = 0, this.answers = const []});
  final List<String> questionIds;
  final int cursor;
  final List<Answer> answers;

  ReviewSession copyWith({int? cursor, List<Answer>? answers}) =>
      ReviewSession(questionIds: questionIds, cursor: cursor ?? this.cursor, answers: answers ?? this.answers);

  Map<String, dynamic> toJson() => {
        'questionIds': questionIds,
        'cursor': cursor,
        'answers': [for (final a in answers) a.toJson()],
      };
}

/// Profil belajar dengan bentuk JSON yang sama seperti versi web (`Profile` di app/src/domain/types.ts),
/// supaya cadangan dari web bisa dipulihkan di aplikasi dan sebaliknya.
///
/// Maskot disimpan dalam bentuk JSON `MascotConfig` (lihat domain/mascot.dart), sudah divalidasi saat profil dibaca.
class Profile {
  const Profile({
    this.curriculum = 'shaharil',
    this.language = Language.id,
    this.onboarded = false,
    this.toursSeen = const [],
    this.mascot = const {},
    this.theme = ThemePreference.system,
    this.translation = true,
    this.sound = true,
    this.dates = 0,
    this.xp = 0,
    this.activityDays = const [],
    required this.hintDay,
    this.hintsUsed = 0,
    this.hintsPurchased = 0,
    this.ownedAnimals = const ['hudhud'],
    this.ownedSkins = const ['none'],
    this.ownedItems = defaultItems,
    this.completedActivities = const [],
    this.creditedQuestions = const [],
    this.mastery = const {},
    this.bestScores = const {},
    this.rewardedUnits = const [],
    this.chestRewards = const {},
    this.session,
    this.savedSessions = const {},
    this.reviews = const {},
    this.reviewSession,
  });

  static const defaultItems = ['hand:none', 'hand:qalam', 'hand:inkpot', 'hand:book', 'head:none', 'neck:none'];
  static const storageKey = 'midad.profile.v1';
  static const animalKeys = ['hudhud', 'cat', 'camel', 'turtle', 'oryx'];
  static const skinKeys = ['none', 'sailor', 'vest', 'batik', 'dishdasha', 'koko', 'nakhoda', 'scholar', 'goldbisht', 'nightink'];
  static const itemKeys = [
    'hand:none', 'hand:qalam', 'hand:inkpot', 'hand:book', 'hand:lantern', 'hand:dates', 'hand:dhow', 'hand:telescope', 'hand:scroll', //
    'head:none', 'head:kumma', 'head:mussar', 'head:peci', 'neck:none', 'neck:scarf',
  ];

  final String? curriculum;
  final Language language;
  final bool onboarded;
  final List<String> toursSeen;
  final Map<String, dynamic> mascot;
  final ThemePreference theme;
  final bool translation;
  final bool sound;
  final int dates;
  final int xp;
  final List<String> activityDays;
  final String hintDay;
  final int hintsUsed;
  final int hintsPurchased;
  final List<String> ownedAnimals;
  final List<String> ownedSkins;
  final List<String> ownedItems;
  final List<String> completedActivities;
  final List<String> creditedQuestions;
  final Map<String, int> mastery;

  /// Nilai kuis terbaik per wahdah, berkunci nomor wahdah ("1", "2", ...).
  final Map<String, int> bestScores;
  final List<int> rewardedUnits;
  final Map<String, String> chestRewards;
  final Session? session;
  final Map<String, Session> savedSessions;
  final Map<String, ReviewEntry> reviews;
  final ReviewSession? reviewSession;

  /// Profil baru, setara `createProfile` + kurikulum Shaharil di app/src/store.tsx. Maskot bawaan diisi oleh [ProfileStore].
  factory Profile.create([DateTime? now, Map<String, dynamic> mascot = const {}]) => Profile(hintDay: localDay(now), mascot: mascot);

  /// Membaca profil dengan toleran, setara `parseProfile` di app/src/domain/progress.ts: nilai rusak diganti bawaan,
  /// dan sesi, ulangan, serta kunci progres yang tidak cocok dengan materi dibuang.
  factory Profile.fromJson(Object? raw, Content content, [DateTime? now]) {
    final r = _record(raw);
    if (r['version'] != 1) throw const FormatException('Profil tidak didukung atau rusak');
    final base = Profile.create(now);
    final language = Language.parse(r['language']);
    final onboarded = r['onboarded'] == true;
    final reviews = _parseReviews(r['reviews'], content, language);
    final session = _parseSession(r['session'], content, language);
    final savedSessions = <String, Session>{};
    for (final MapEntry(:key, :value) in _record(r['savedSessions']).entries) {
      if (!content.activityKeys.contains(key)) continue;
      final saved = _parseSession(value, content, language);
      if (saved != null && activityKey(saved.unitId, saved.activityId) == key) savedSessions[key] = saved;
    }
    if (session != null) {
      savedSessions.remove(activityKey(session.unitId, session.activityId));
      // Cadangan v1 lama belum punya antrean ulangan: kesalahan di pelajaran yang sedang berjalan dipulihkan.
      if (r['reviews'] == null) {
        for (final a in session.answers) {
          final q = content.source(a.questionId, language)?.question;
          if (q != null && q.kind != QuestionKind.study && (!a.correct || a.skipped)) {
            reviews[a.questionId] = ReviewEntry(
              reason: a.skipped && q.kind == QuestionKind.speak ? 'speech-skipped' : 'incorrect',
              failures: 1,
              lastAttemptDay: localDay(now),
            );
          }
        }
      }
    }
    final ownedAnimals = {'hudhud', ..._strings(r['ownedAnimals']).where(animalKeys.contains)}.toList();
    final ownedSkins = {'none', ..._strings(r['ownedSkins']).where(skinKeys.contains)}.toList();
    final ownedItems = {...defaultItems, ..._strings(r['ownedItems']).where(itemKeys.contains)}.toList();
    // Maskot divalidasi, lalu bagian yang belum dimiliki dikembalikan ke bawaan (setara parseProfile di web).
    var mascot = content.mascot.validate(r['mascot']).toJson();
    if (!ownedAnimals.contains(mascot['animal'])) mascot = content.mascot.defaults('hudhud').toJson();
    if (!ownedSkins.contains(mascot['skin'])) mascot['skin'] = 'none';
    if (!ownedItems.contains('hand:${mascot['hand']}')) mascot['hand'] = 'qalam';
    for (final slot in const ['head', 'neck']) {
      if (!ownedItems.contains('$slot:${mascot[slot]}')) mascot[slot] = 'none';
    }
    return Profile(
      curriculum: r['curriculum'] == 'shaharil' ? 'shaharil' : null,
      language: language,
      onboarded: onboarded,
      // Profil sebelum ada tur per halaman: tur beranda dianggap sudah dilihat.
      toursSeen: r['toursSeen'] != null
          ? _strings(r['toursSeen']).where(content.tours.containsKey).toList()
          : r['tourDone'] == true || (r['tourDone'] == null && onboarded)
              ? const ['home']
              : const [],
      mascot: mascot,
      theme: ThemePreference.parse(r['theme']),
      translation: r['translation'] == true,
      sound: r['sound'] != false,
      dates: _int(r['dates']),
      xp: _int(r['xp']),
      activityDays: _strings(r['activityDays']).where(validDay).toList()..sort(),
      hintDay: validDay(r['hintDay']) ? r['hintDay'] as String : base.hintDay,
      hintsUsed: _int(r['hintsUsed'], 8),
      hintsPurchased: _int(r['hintsPurchased'], 5),
      ownedAnimals: ownedAnimals,
      ownedSkins: ownedSkins,
      ownedItems: ownedItems,
      completedActivities: _strings(r['completedActivities']).where(content.activityKeys.contains).toList(),
      creditedQuestions: _strings(r['creditedQuestions']).where(RegExp(r'^u[123]-[a-z0-9-]+$').hasMatch).take(2000).toList(),
      mastery: {
        for (final MapEntry(:key, :value) in _record(r['mastery']).entries)
          if (content.wordKeys.contains(key)) key: _int(value, 3),
      },
      bestScores: {
        for (final MapEntry(:key, :value) in _record(r['bestScores']).entries)
          if (const ['1', '2', '3'].contains(key)) key: _int(value, 100),
      },
      rewardedUnits: _array(r['rewardedUnits']).whereType<num>().where((n) => n == 1 || n == 2 || n == 3).map((n) => n.toInt()).toSet().toList(),
      chestRewards: {
        for (final MapEntry(:key, :value) in _record(r['chestRewards']).entries)
          if (const ['1', '2', '3'].contains(key) && value is String && itemKeys.contains(value)) key: value,
      },
      session: session,
      savedSessions: savedSessions,
      reviews: reviews,
      reviewSession: _parseReviewSession(r['reviewSession'], content, language),
    );
  }

  Map<String, dynamic> toJson() => {
        'version': 1,
        if (curriculum != null) 'curriculum': curriculum,
        'language': language.name,
        'onboarded': onboarded,
        'toursSeen': toursSeen,
        'mascot': mascot,
        'theme': theme.name,
        'translation': translation,
        'sound': sound,
        'dates': dates,
        'xp': xp,
        'activityDays': activityDays,
        'hintDay': hintDay,
        'hintsUsed': hintsUsed,
        'hintsPurchased': hintsPurchased,
        'ownedAnimals': ownedAnimals,
        'ownedSkins': ownedSkins,
        'ownedItems': ownedItems,
        'completedActivities': completedActivities,
        'creditedQuestions': creditedQuestions,
        'mastery': mastery,
        'bestScores': bestScores,
        'rewardedUnits': rewardedUnits,
        'chestRewards': chestRewards,
        'session': session?.toJson(),
        'savedSessions': savedSessions.map((k, v) => MapEntry(k, v.toJson())),
        'reviews': reviews.map((k, v) => MapEntry(k, v.toJson())),
        'reviewSession': reviewSession?.toJson(),
      };

  /// Salinan dengan sebagian field diganti. `session` dan `reviewSession` boleh diisi null untuk mengosongkannya.
  Profile copyWith({
    Language? language,
    bool? onboarded,
    List<String>? toursSeen,
    Map<String, dynamic>? mascot,
    ThemePreference? theme,
    bool? translation,
    bool? sound,
    int? dates,
    int? xp,
    List<String>? activityDays,
    String? hintDay,
    int? hintsUsed,
    int? hintsPurchased,
    List<String>? ownedAnimals,
    List<String>? ownedSkins,
    List<String>? ownedItems,
    List<String>? completedActivities,
    List<String>? creditedQuestions,
    Map<String, int>? mastery,
    Map<String, int>? bestScores,
    List<int>? rewardedUnits,
    Map<String, String>? chestRewards,
    Object? session = _keep,
    Map<String, Session>? savedSessions,
    Map<String, ReviewEntry>? reviews,
    Object? reviewSession = _keep,
  }) =>
      Profile(
        curriculum: curriculum,
        language: language ?? this.language,
        onboarded: onboarded ?? this.onboarded,
        toursSeen: toursSeen ?? this.toursSeen,
        mascot: mascot ?? this.mascot,
        theme: theme ?? this.theme,
        translation: translation ?? this.translation,
        sound: sound ?? this.sound,
        dates: dates ?? this.dates,
        xp: xp ?? this.xp,
        activityDays: activityDays ?? this.activityDays,
        hintDay: hintDay ?? this.hintDay,
        hintsUsed: hintsUsed ?? this.hintsUsed,
        hintsPurchased: hintsPurchased ?? this.hintsPurchased,
        ownedAnimals: ownedAnimals ?? this.ownedAnimals,
        ownedSkins: ownedSkins ?? this.ownedSkins,
        ownedItems: ownedItems ?? this.ownedItems,
        completedActivities: completedActivities ?? this.completedActivities,
        creditedQuestions: creditedQuestions ?? this.creditedQuestions,
        mastery: mastery ?? this.mastery,
        bestScores: bestScores ?? this.bestScores,
        rewardedUnits: rewardedUnits ?? this.rewardedUnits,
        chestRewards: chestRewards ?? this.chestRewards,
        session: identical(session, _keep) ? this.session : session as Session?,
        savedSessions: savedSessions ?? this.savedSessions,
        reviews: reviews ?? this.reviews,
        reviewSession: identical(reviewSession, _keep) ? this.reviewSession : reviewSession as ReviewSession?,
      );
}

/// Sesi yang tersimpan hanya dipakai bila jawabannya cocok dengan bank soal saat ini (setara `parseSession`).
Session? _parseSession(Object? raw, Content content, Language language) {
  final s = _record(raw);
  final unit = s['unitId'] is int ? content.unit(s['unitId'] as int) : null;
  final activity = unit?.activity('${s['activityId']}');
  if (unit == null || activity == null) return null;
  final version = s['questionVersion'] ?? 1;
  if (version != 1 && version != 2) throw const FormatException('Versi soal tidak didukung');
  final bank = content.questions(unit, activity, language);
  final answers = <Answer>[];
  for (final (index, value) in _array(s['answers']).indexed) {
    final a = _record(value);
    final q = index < bank.length ? bank[index] : null;
    if (q == null || a['questionId'] != q.id || a['correct'] is! bool || a['skipped'] is! bool || a['hinted'] is! bool) break;
    answers.add(Answer(questionId: q.id, correct: a['correct'] as bool, skipped: a['skipped'] as bool, hinted: a['hinted'] as bool, wordId: q.word?.idKey));
  }
  final cursor = _int(s['cursor'], bank.length).clamp(0, answers.length);
  return Session(
    unitId: unit.id,
    activityId: activity.id,
    questionVersion: version as int,
    cursor: cursor,
    answers: answers.take(cursor + 1).toList(),
    hintAt: s['hintAt'] == cursor ? cursor : null,
  );
}

Map<String, ReviewEntry> _parseReviews(Object? raw, Content content, Language language) => {
      for (final MapEntry(:key, :value) in _record(raw).entries)
        key: ?_reviewEntry(content.source(key, language), _record(value)),
    };

ReviewEntry? _reviewEntry(QuestionSource? source, Map<String, dynamic> entry) {
  if (source == null || source.question.kind == QuestionKind.study || !validDay(entry['lastAttemptDay'])) return null;
  final reason = entry['reason'];
  if (reason != 'incorrect' && !(reason == 'speech-skipped' && source.question.kind == QuestionKind.speak)) return null;
  return ReviewEntry(reason: reason as String, failures: _int(entry['failures'], 10000).clamp(1, 10000), lastAttemptDay: entry['lastAttemptDay'] as String);
}

ReviewSession? _parseReviewSession(Object? raw, Content content, Language language) {
  final s = _record(raw);
  final rawIds = s['questionIds'];
  if (rawIds is! List || rawIds.isEmpty || rawIds.length > 1000) return null;
  final ids = <String>[];
  for (final id in rawIds) {
    if (id is! String || ids.contains(id)) return null;
    final source = content.source(id, language);
    if (source == null || source.question.kind == QuestionKind.study) return null;
    ids.add(id);
  }
  final answers = <Answer>[];
  for (final (index, value) in _array(s['answers']).indexed) {
    final a = _record(value);
    final source = index < ids.length ? content.source(ids[index], language) : null;
    if (source == null || a['questionId'] != ids[index] || a['correct'] is! bool || a['skipped'] is! bool) break;
    answers.add(Answer(questionId: ids[index], correct: a['correct'] as bool, skipped: a['skipped'] as bool, hinted: false, wordId: source.question.word?.idKey));
  }
  final cursor = _int(s['cursor'], ids.length).clamp(0, answers.length);
  return ReviewSession(questionIds: ids, cursor: cursor, answers: answers.take(cursor + 1).toList());
}
