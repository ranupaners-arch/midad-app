import 'content.dart';
import 'profile.dart';

/// Aturan progres, setara app/src/domain/progress.ts, reviews.ts, checkpoints.ts, dan hints.ts.
/// Setiap fungsi mengembalikan profil baru; bila aturan tidak mengizinkan, profil lama dikembalikan apa adanya.

/// Hadiah kuis wahdah.
class UnitReward {
  const UnitReward({required this.firstPass, required this.dates, required this.score, required this.stars, this.skin});
  final bool firstPass;
  final int dates;
  final int score;
  final int stars;
  final String? skin;
}

/// Pelajaran yang bisa dilanjutkan, untuk daftar di halaman Perjalanan.
class SavedLesson {
  const SavedLesson({required this.unit, required this.activity, required this.session, required this.total, required this.position});
  final Unit unit;
  final Activity activity;
  final Session session;
  final int total;
  final int position;
}

/// Harga katalog, berkunci `kategori:kunci`. Harga dan kelayakan selalu dari sini, tidak dari permintaan UI.
const catalogPrices = {
  'animal:cat': 200, 'skin:sailor': 100, 'skin:vest': 100, 'skin:batik': 150, 'skin:koko': 400, //
  'item:hand:lantern': 30, 'item:hand:dates': 20, 'item:hand:dhow': 60, 'item:hand:telescope': 40, 'item:hand:scroll': 40,
  'item:head:kumma': 50, 'item:head:mussar': 80, 'item:head:peci': 30, 'item:neck:scarf': 40,
};

List<String> _sortedWith(List<String> days, String day) => days.contains(day) ? days : ([...days, day]..sort());

/// Hari berturut-turut dengan aktivitas belajar, sampai hari ini atau kemarin.
int streak(Profile p, [DateTime? now]) {
  final today = dayNumber(localDay(now));
  final days = p.activityDays.map(dayNumber).toSet();
  var cursor = days.contains(today) ? today : today - 1, count = 0;
  while (days.contains(cursor)) {
    count++;
    cursor--;
  }
  return count;
}

/// Nilai pelajaran dalam persen; kartu belajar tidak dinilai.
int sessionScore(Session session) {
  final graded = session.answers.where((a) => !a.questionId.contains('-study-')).toList();
  return graded.isEmpty ? 0 : (graded.where((a) => a.correct && !a.skipped).length / graded.length * 100).round();
}

/// Dua jawaban terakhir yang dinilai sama-sama salah: maskot menawarkan petunjuk.
bool hasRepeatedMistakes(Session? session) {
  if (session == null || session.activityId == 'quiz') return false;
  final graded = session.answers.where((a) => !a.skipped && !a.questionId.contains('-study-')).toList();
  final lastTwo = graded.skip(graded.length < 2 ? 0 : graded.length - 2).toList();
  return lastTwo.length == 2 && lastTwo.every((a) => !a.correct);
}

int availableHints(Profile p, [DateTime? now]) =>
    p.hintDay == localDay(now) ? (3 + p.hintsPurchased - p.hintsUsed).clamp(0, 1 << 30) : 3;

Profile buyHint(Profile p, [DateTime? now]) {
  final sameDay = p.hintDay == localDay(now), purchased = sameDay ? p.hintsPurchased : 0;
  if (p.dates < 10 || purchased >= 5) return p;
  return p.copyWith(dates: p.dates - 10, hintDay: localDay(now), hintsUsed: sameDay ? p.hintsUsed : 0, hintsPurchased: purchased + 1);
}

/// Membeli hewan, skin, atau item (`category`: `animal`, `skin`, `item`).
Profile purchase(Profile p, String category, String key) {
  final price = catalogPrices['$category:$key'];
  final owned = switch (category) { 'animal' => p.ownedAnimals, 'skin' => p.ownedSkins, _ => p.ownedItems };
  if (price == null || owned.contains(key) || p.dates < price) return p;
  final next = [...owned, key];
  return switch (category) {
    'animal' => p.copyWith(dates: p.dates - price, ownedAnimals: next),
    'skin' => p.copyWith(dates: p.dates - price, ownedSkins: next),
    _ => p.copyWith(dates: p.dates - price, ownedItems: next),
  };
}

extension ProgressRules on Content {
  bool isUnitUnlocked(Profile p, int unitId) => unitId == 1 || (unitId <= units.length && p.rewardedUnits.contains(unitId - 1));

  /// Persen kosakata wahdah yang sudah dikuasai (mastery 3).
  int masteryPct(Profile p, Unit unit) => (unit.words.where((w) => (p.mastery[w.idKey] ?? 0) >= 3).length / unit.words.length * 100).round();

  /// Aktivitas terbuka berurutan; kuis butuh semua aktivitas lain selesai dan kosakata dikuasai minimal 80%.
  bool isActivityUnlocked(Profile p, Unit unit, String id) {
    if (!isUnitUnlocked(p, unit.id)) return false;
    final list = unit.activities, index = list.indexWhere((a) => a.id == id);
    if (index < 0) return false;
    if (p.completedActivities.contains(activityKey(unit.id, id))) return true;
    if (id == 'quiz') {
      return list.take(list.length - 1).every((a) => p.completedActivities.contains(activityKey(unit.id, a.id))) && masteryPct(p, unit) >= 80;
    }
    return index == 0 || p.completedActivities.contains(activityKey(unit.id, list[index - 1].id));
  }

  Session? lessonCheckpoint(Profile p, int unitId, String activityId) {
    final s = p.session;
    return s != null && s.unitId == unitId && s.activityId == activityId ? s : p.savedSessions[activityKey(unitId, activityId)];
  }

  /// Membuka pelajaran: melanjutkan titik simpan bila ada; pelajaran yang sedang berjalan disimpan dulu.
  Profile beginSession(Profile p, int unitId, String activityId) {
    final u = unit(unitId);
    if (u == null || !isActivityUnlocked(p, u, activityId)) return p;
    final current = p.session;
    if (current != null && current.unitId == unitId && current.activityId == activityId) return p;
    final session = lessonCheckpoint(p, unitId, activityId) ?? Session(unitId: unitId, activityId: activityId);
    final saved = {...p.savedSessions};
    if (current != null) saved[activityKey(current.unitId, current.activityId)] = current;
    saved.remove(activityKey(unitId, activityId));
    return p.copyWith(savedSessions: saved, session: session);
  }

  List<Question> _sessionBank(Profile p, Session s) {
    final u = unit(s.unitId), a = u?.activity(s.activityId);
    return u == null || a == null ? const [] : questions(u, a, p.language);
  }

  Profile answerQuestion(Profile p, Question q, bool correct, {bool skipped = false, DateTime? now}) {
    final s = p.session;
    if (s == null || s.answers.length > s.cursor) return p;
    final bank = _sessionBank(p, s);
    if (s.cursor >= bank.length || bank[s.cursor].id != q.id) return p;
    final hinted = s.hintAt == s.cursor;
    final answer = Answer(questionId: q.id, correct: correct, skipped: skipped, hinted: hinted, wordId: q.word?.idKey);
    return recordLearningAnswer(p, q.id, correct, skipped, hinted, now).copyWith(session: s.copyWith(answers: [...s.answers, answer]));
  }

  Profile advanceSession(Profile p) {
    final s = p.session;
    if (s == null || s.answers.length <= s.cursor) return p;
    return p.copyWith(session: s.copyWith(cursor: s.cursor + 1, hintAt: null));
  }

  /// Menutup pelajaran yang semua soalnya terjawab. Kuis lulus dengan nilai minimal 80 dan memberi hadiah sekali per wahdah.
  ({Profile profile, UnitReward? reward}) completeSession(Profile p, [DateTime? now]) {
    final s = p.session;
    if (s == null) return (profile: p, reward: null);
    final u = unit(s.unitId)!, activity = u.activity(s.activityId)!;
    final bank = questions(u, activity, p.language);
    if (s.cursor < bank.length || s.answers.length < bank.length) return (profile: p, reward: null);
    final key = activityKey(u.id, activity.id);
    final completed = p.completedActivities.contains(key) ? p.completedActivities : [...p.completedActivities, key];
    if (activity.kind != ActivityKind.quiz) return (profile: p.copyWith(completedActivities: completed, session: null), reward: null);

    final score = sessionScore(s), unitKey = '${u.id}';
    final best = score > (p.bestScores[unitKey] ?? 0) ? score : p.bestScores[unitKey] ?? 0;
    final next = p.copyWith(bestScores: {...p.bestScores, unitKey: best}, session: null);
    if (score < 80) return (profile: next, reward: UnitReward(firstPass: false, dates: 0, score: score, stars: 0));
    final firstPass = !p.rewardedUnits.contains(u.id);
    final dates = firstPass ? 30 + (score >= 95 ? 20 : 0) : 0;
    final skin = firstPass && u.id == 3 ? 'sailor' : null;
    return (
      profile: next.copyWith(
        dates: p.dates + dates,
        xp: p.xp + (firstPass ? 30 : 0),
        completedActivities: completed,
        rewardedUnits: firstPass ? [...p.rewardedUnits, u.id] : p.rewardedUnits,
        activityDays: _sortedWith(p.activityDays, localDay(now)),
        ownedAnimals: u.id >= 2 ? {...p.ownedAnimals, 'camel'}.toList() : p.ownedAnimals,
        ownedSkins: skin != null ? {...p.ownedSkins, skin}.toList() : p.ownedSkins,
      ),
      reward: UnitReward(firstPass: firstPass, dates: dates, score: score, stars: score >= 95 ? 3 : score >= 90 ? 2 : 1, skin: skin),
    );
  }

  /// Peti harta wahdah terbuka setelah percakapan selesai: 10 kurma dan satu item.
  Profile openChest(Profile p, int unitId) {
    if (p.chestRewards.containsKey('$unitId') || !p.completedActivities.contains(activityKey(unitId, 'dialogue'))) return p;
    const rewards = ['hand:lantern', 'head:peci', 'neck:scarf'];
    if (unitId < 1 || unitId > rewards.length) return p;
    final reward = rewards[unitId - 1];
    return p.copyWith(dates: p.dates + 10, ownedItems: {...p.ownedItems, reward}.toList(), chestRewards: {...p.chestRewards, '$unitId': reward});
  }

  Profile useHint(Profile p, [DateTime? now]) {
    final s = p.session;
    if (s == null || s.activityId == 'quiz' || s.answers.length > s.cursor || s.hintAt == s.cursor || availableHints(p, now) <= 0) return p;
    final sameDay = p.hintDay == localDay(now);
    return p.copyWith(
      hintDay: localDay(now),
      hintsUsed: (sameDay ? p.hintsUsed : 0) + 1,
      hintsPurchased: sameDay ? p.hintsPurchased : 0,
      session: s.copyWith(hintAt: s.cursor),
    );
  }

  /// Aturan nilai bersama untuk pelajaran dan ulangan. Jawaban kuis tidak pernah memberi XP ulangan.
  Profile recordLearningAnswer(Profile p, String id, bool correct, bool skipped, bool hinted, [DateTime? now]) {
    final source = this.source(id, p.language);
    if (source == null || source.question.kind == QuestionKind.study) return p;
    final q = source.question, today = localDay(now);
    final success = correct && !skipped;
    final firstCredit = success && source.activityKind != ActivityKind.quiz && !p.creditedQuestions.contains(id);
    final reviews = {...p.reviews};
    if (success) {
      reviews.remove(id);
    } else {
      reviews[id] = ReviewEntry(
        reason: skipped && q.kind == QuestionKind.speak ? 'speech-skipped' : 'incorrect',
        failures: ((reviews[id]?.failures ?? 0) + 1).clamp(0, 10000),
        lastAttemptDay: today,
      );
    }
    final word = q.word;
    return p.copyWith(
      reviews: reviews,
      xp: p.xp + (firstCredit ? (hinted ? 2 : 5) : 0),
      creditedQuestions: firstCredit ? [...p.creditedQuestions, id] : p.creditedQuestions,
      mastery: firstCredit && word != null ? {...p.mastery, word.idKey: ((p.mastery[word.idKey] ?? 0) + 1).clamp(0, 3)} : p.mastery,
      activityDays: success ? _sortedWith(p.activityDays, today) : p.activityDays,
    );
  }

  /// Soal yang menunggu diulang: hari terlama dulu, lalu yang paling sering salah.
  List<QuestionSource> pendingReviews(Profile p, [int? unitId]) {
    final entries = p.reviews.entries.toList()
      ..sort((a, b) {
        final byDay = a.value.lastAttemptDay.compareTo(b.value.lastAttemptDay);
        if (byDay != 0) return byDay;
        final byFailures = b.value.failures - a.value.failures;
        return byFailures != 0 ? byFailures : a.key.compareTo(b.key);
      });
    return [
      for (final e in entries)
        if (source(e.key, p.language) case final s? when unitId == null || s.unitId == unitId) s,
    ];
  }

  Profile beginReview(Profile p) {
    if (p.reviewSession != null) return p;
    final ids = [for (final s in pendingReviews(p)) s.question.id];
    return ids.isEmpty ? p : p.copyWith(reviewSession: ReviewSession(questionIds: ids));
  }

  Profile answerReview(Profile p, String id, bool correct, {bool skipped = false, DateTime? now}) {
    final s = p.reviewSession;
    if (s == null || s.cursor >= s.questionIds.length || s.questionIds[s.cursor] != id || s.answers.length > s.cursor) return p;
    final q = source(id, p.language)?.question;
    if (q == null) return p;
    final answer = Answer(questionId: id, correct: correct, skipped: skipped, hinted: false, wordId: q.word?.idKey);
    return recordLearningAnswer(p, id, correct, skipped, false, now).copyWith(reviewSession: s.copyWith(answers: [...s.answers, answer]));
  }

  Profile advanceReview(Profile p) {
    final s = p.reviewSession;
    return s == null || s.answers.length <= s.cursor ? p : p.copyWith(reviewSession: s.copyWith(cursor: s.cursor + 1));
  }

  Profile completeReview(Profile p) {
    final s = p.reviewSession;
    return s != null && s.cursor >= s.questionIds.length ? p.copyWith(reviewSession: null) : p;
  }

  /// Pelajaran yang sedang berjalan lebih dulu, lalu titik simpan terbaru.
  List<SavedLesson> savedLessons(Profile p) {
    final sessions = [if (p.session != null) p.session!, ...p.savedSessions.values.toList().reversed];
    return [
      for (final s in sessions)
        if (unit(s.unitId) case final u?)
          if (u.activity(s.activityId) case final a? when isActivityUnlocked(p, u, a.id))
            SavedLesson(
              unit: u,
              activity: a,
              session: s,
              total: questions(u, a, p.language).length,
              position: (s.cursor + 1).clamp(0, questions(u, a, p.language).length),
            ),
    ];
  }

  /// Hewan yang bisa dipakai: yang dimiliki, unta setelah lulus Wahdah 2, dan penyu dengan streak 7 hari.
  bool animalEarned(Profile p, String animal, [DateTime? now]) =>
      p.ownedAnimals.contains(animal) || (animal == 'camel' && p.rewardedUnits.contains(2)) || (animal == 'turtle' && streak(p, now) >= 7);

  /// Memakai konfigurasi maskot baru bila semua bagiannya sudah dimiliki (setara `equipMascot`).
  Profile equipMascot(Profile p, Object? raw, [DateTime? now]) {
    final m = mascot.validate(raw);
    final owned = {...p.ownedAnimals, if (p.rewardedUnits.contains(2)) 'camel', if (streak(p, now) >= 7) 'turtle'}.toList();
    if (!owned.contains(m.animal) || !p.ownedSkins.contains(m.skin)) return p;
    if (!p.ownedItems.contains('hand:${m.hand}') || !p.ownedItems.contains('head:${m.head}') || !p.ownedItems.contains('neck:${m.neck}')) return p;
    final json = m.toJson()..remove('emote')..remove('mark');
    return p.copyWith(ownedAnimals: owned, mascot: json);
  }

  /// Semua wahdah sudah lulus kuis.
  bool allUnitsRewarded(Profile p) => units.every((u) => p.rewardedUnits.contains(u.id));
}
