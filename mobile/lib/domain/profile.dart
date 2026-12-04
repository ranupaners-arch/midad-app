import 'localized.dart';

/// Hari lokal "YYYY-MM-DD", sama dengan `localDay` di app/src/domain/calendar.ts.
String localDay([DateTime? now]) {
  final d = now ?? DateTime.now();
  String two(int n) => n.toString().padLeft(2, '0');
  return '${d.year}-${two(d.month)}-${two(d.day)}';
}

bool _validDay(Object? day) {
  if (day is! String || !RegExp(r'^\d{4}-\d{2}-\d{2}$').hasMatch(day)) return false;
  final parsed = DateTime.tryParse(day);
  return parsed != null && localDay(parsed) == day;
}

int _int(Object? n, [int max = 1000000]) => n is num && n.isFinite ? n.floor().clamp(0, max) : 0;
List<String> _strings(Object? value) => value is List ? value.whereType<String>().toSet().toList() : <String>[];
Map<String, dynamic> _record(Object? value) => value is Map ? value.cast<String, dynamic>() : <String, dynamic>{};

enum ThemePreference {
  system,
  light,
  dark;

  static ThemePreference parse(Object? value) => value == 'light' ? light : value == 'dark' ? dark : system;
}

/// Profil belajar dengan bentuk JSON yang sama seperti versi web (`Profile` di app/src/domain/types.ts),
/// supaya cadangan dari web bisa dipulihkan di aplikasi dan sebaliknya.
///
/// Bagian yang logikanya belum dipindah ke Flutter (maskot, sesi pelajaran, ulangan) disimpan apa adanya
/// sebagai JSON, sehingga tidak hilang saat profil disimpan ulang.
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
  final Map<String, int> bestScores;
  final List<int> rewardedUnits;
  final Map<String, String> chestRewards;
  final Map<String, dynamic>? session;
  final Map<String, dynamic> savedSessions;
  final Map<String, dynamic> reviews;
  final Map<String, dynamic>? reviewSession;

  /// Profil baru, setara `createProfile` + kurikulum Shaharil di app/src/store.tsx.
  factory Profile.create([DateTime? now]) => Profile(hintDay: localDay(now));

  /// Membaca profil dengan toleran: nilai rusak diganti bawaan, seperti `parseProfile` di versi web.
  factory Profile.fromJson(Object? raw, [DateTime? now]) {
    final r = _record(raw);
    if (r['version'] != 1) throw const FormatException('Profil tidak didukung atau rusak');
    final base = Profile.create(now);
    return Profile(
      curriculum: r['curriculum'] == 'shaharil' ? 'shaharil' : null,
      language: Language.parse(r['language']),
      onboarded: r['onboarded'] == true,
      toursSeen: _strings(r['toursSeen']),
      mascot: _record(r['mascot']),
      theme: ThemePreference.parse(r['theme']),
      translation: r['translation'] == true,
      sound: r['sound'] != false,
      dates: _int(r['dates']),
      xp: _int(r['xp']),
      activityDays: _strings(r['activityDays']).where(_validDay).toList()..sort(),
      hintDay: _validDay(r['hintDay']) ? r['hintDay'] as String : base.hintDay,
      hintsUsed: _int(r['hintsUsed'], 8),
      hintsPurchased: _int(r['hintsPurchased'], 5),
      ownedAnimals: {'hudhud', ..._strings(r['ownedAnimals'])}.toList(),
      ownedSkins: {'none', ..._strings(r['ownedSkins'])}.toList(),
      ownedItems: {...defaultItems, ..._strings(r['ownedItems'])}.toList(),
      completedActivities: _strings(r['completedActivities']),
      creditedQuestions: _strings(r['creditedQuestions']),
      mastery: _record(r['mastery']).map((k, v) => MapEntry(k, _int(v, 3))),
      bestScores: _record(r['bestScores']).map((k, v) => MapEntry(k, _int(v, 100))),
      rewardedUnits: (r['rewardedUnits'] is List ? (r['rewardedUnits'] as List).whereType<int>().toSet().toList() : <int>[]),
      chestRewards: _record(r['chestRewards']).map((k, v) => MapEntry(k, '$v')),
      session: r['session'] is Map ? _record(r['session']) : null,
      savedSessions: _record(r['savedSessions']),
      reviews: _record(r['reviews']),
      reviewSession: r['reviewSession'] is Map ? _record(r['reviewSession']) : null,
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
        'session': session,
        'savedSessions': savedSessions,
        'reviews': reviews,
        'reviewSession': reviewSession,
      };

  Profile copyWith({Language? language, bool? onboarded, ThemePreference? theme, bool? translation, bool? sound, List<String>? toursSeen}) {
    final json = toJson();
    if (language != null) json['language'] = language.name;
    if (onboarded != null) json['onboarded'] = onboarded;
    if (theme != null) json['theme'] = theme.name;
    if (translation != null) json['translation'] = translation;
    if (sound != null) json['sound'] = sound;
    if (toursSeen != null) json['toursSeen'] = toursSeen;
    return Profile.fromJson(json);
  }
}
