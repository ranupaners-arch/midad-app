import 'dart:async';

import 'package:go_router/go_router.dart';
import 'package:material_ui/material_ui.dart';

import '../data/profile_store.dart';
import '../domain/content.dart';
import '../domain/localized.dart';
import '../domain/profile.dart';
import '../domain/progress.dart';
import '../theme/theme.dart';
import '../ui/bilingual.dart';
import '../ui/button.dart';
import '../ui/companion.dart';
import '../ui/lesson_audio.dart';
import '../ui/lesson_header.dart';
import '../ui/level_up_travel.dart';
import '../ui/mascot_view.dart';
import '../ui/midad_icon.dart';
import '../ui/page.dart';
import '../ui/progress_bar.dart';
import '../ui/question_view.dart';
import '../ui/surface.dart';
import '../ui/tour.dart';
import '../ui/ui_text.dart';

/// Halaman Pelajaran, setara app/src/screens/Lesson.tsx: pemeriksaan kesiapan kuis, satu soal per layar,
/// panel umpan balik, petunjuk, teman belajar yang bereaksi, dan layar hasil. Tur per halaman menyusul bersama onboarding.
class LessonScreen extends StatefulWidget {
  const LessonScreen({super.key, required this.unit, required this.activity});

  final Unit unit;
  final Activity activity;

  @override
  State<LessonScreen> createState() => _LessonScreenState();
}

class _LessonScreenState extends State<LessonScreen> {
  bool _quizConfirmed = false;

  @override
  Widget build(BuildContext context) {
    final store = ProfileScope.of(context), p = store.profile, content = store.content;
    final resuming = content.lessonCheckpoint(p, widget.unit.id, widget.activity.id) != null;
    if (widget.activity.kind == ActivityKind.quiz && content.masteryPct(p, widget.unit) < 100 && !resuming && !_quizConfirmed) {
      return _QuizReadiness(unit: widget.unit, onConfirm: () => setState(() => _quizConfirmed = true));
    }
    return _Lesson(key: ValueKey('${widget.unit.id}:${widget.activity.id}'), unit: widget.unit, activity: widget.activity);
  }
}

class _QuizReadiness extends StatelessWidget {
  const _QuizReadiness({required this.unit, required this.onConfirm});
  final Unit unit;
  final VoidCallback onConfirm;

  @override
  Widget build(BuildContext context) {
    final store = ProfileScope.of(context), t = context.tokens, pct = store.content.masteryPct(store.profile, unit);
    return MidadPage(children: [
      BackLink(title: unit.title, onTap: () => context.go('/unit/${unit.id}')),
      const Center(child: MascotView(size: 160, emote: 'think')),
      const SizedBox(height: Space.s5),
      UiText('قَبْلَ الْاِخْتِبَارِ', align: TextAlign.center, style: MidadType.caption.style(color: t.brandInk, weight: 700)),
      Bilingual(l('هَلْ أَنْتَ مُسْتَعِدٌّ؟', 'Siap mencoba kuis?', 'Ready to try the quiz?'), align: TextAlign.center, style: MidadType.titleLg.style(color: t.ink)),
      const SizedBox(height: Space.s5),
      Center(child: NumberText('$pct%', color: t.brandInk, style: MidadType.numLg)),
      const SizedBox(height: Space.s3),
      ProgressBar(value: pct, label: 'إِتْقَانُ الْمُفْرَدَاتِ قَبْلَ الْاِخْتِبَارِ'),
      const SizedBox(height: Space.s6),
      Bilingual(
        l('لَمْ تَتْقِنْ كُلَّ الْمُفْرَدَاتِ بَعْدُ. يُمْكِنُكَ تَجْرِبَةُ الْاِخْتِبَارِ الْآنَ، أَوِ الرُّجُوعُ لِلْمُرَاجَعَةِ. النَّجَاحُ مِنْ ٨٠٪.',
            'Sebagian kosakata belum dikuasai. Kamu boleh mencoba sekarang atau kembali belajar. Nilai lulus tetap 80%; terjemahan jawaban dan petunjuk dimatikan selama kuis.',
            'Some vocabulary is not mastered yet. You may try now or keep practicing. The pass mark remains 80%; answer translations and hints are disabled during the quiz.'),
        force: true,
        align: TextAlign.center,
        style: MidadType.body.style(color: t.inkMuted),
      ),
      const SizedBox(height: Space.s6),
      MidadButton(expand: true, onPressed: onConfirm, child: const UiText('جَرِّبِ الْاِخْتِبَارَ', align: TextAlign.center)),
      const SizedBox(height: Space.s3),
      MidadButton(
        expand: true,
        variant: ButtonVariant.secondary,
        onPressed: () => context.go('/unit/${unit.id}/words'),
        child: const UiText('أَكْمِلِ الْمُرَاجَعَةَ', align: TextAlign.center),
      ),
    ]);
  }
}

/// Hasil pelajaran yang ditampilkan setelah soal terakhir.
class _Result {
  const _Result({required this.correct, required this.total, required this.score, required this.reward, required this.mistakes});
  final int correct;
  final int total;
  final int score;
  final UnitReward? reward;
  final List<Question> mistakes;
}

class _Lesson extends StatefulWidget {
  const _Lesson({super.key, required this.unit, required this.activity});
  final Unit unit;
  final Activity activity;

  @override
  State<_Lesson> createState() => _LessonState();
}

class _LessonState extends State<_Lesson> {
  _Result? _result;
  bool _completing = false;

  /// Bertambah setiap kali layar disentuh; menunda tawaran petunjuk saat pengguna masih aktif.
  final _activity = ValueNotifier(0);

  ProfileStore get _store => ProfileScope.of(context);

  @override
  void initState() {
    super.initState();
    WidgetsBinding.instance.addPostFrameCallback((_) => _begin());
  }

  @override
  void dispose() {
    _activity.dispose();
    super.dispose();
  }

  void _begin() {
    if (!mounted) return;
    _store.update((p) => _store.content.beginSession(p, widget.unit.id, widget.activity.id));
  }

  Session? _session(Profile p) {
    final s = p.session;
    return s != null && s.unitId == widget.unit.id && s.activityId == widget.activity.id ? s : null;
  }

  /// Soal terakhir sudah dijawab dan dilanjutkan: hitung hasil, lalu tutup sesi lewat aturan domain.
  void _complete() {
    if (!mounted || _result != null) return;
    final store = _store, p = store.profile, s = _session(p);
    final bank = store.content.questions(widget.unit, widget.activity, p.language);
    if (s == null || s.cursor < bank.length) {
      _completing = false;
      return;
    }
    final completed = store.content.completeSession(p);
    final graded = s.answers.where((a) => !a.questionId.contains('-study-')).toList();
    setState(() {
      _result = _Result(
        correct: graded.where((a) => a.correct && !a.skipped).length,
        total: graded.length,
        score: sessionScore(s),
        reward: completed.reward,
        mistakes: [for (final q in bank) if (s.answers.any((a) => a.questionId == q.id && !a.correct)) q],
      );
      _completing = false;
    });
    store.update((p) => store.content.completeSession(p).profile);
  }

  @override
  Widget build(BuildContext context) {
    final store = _store, p = store.profile, content = store.content, t = context.tokens;
    final result = _result;
    if (result != null) {
      return _LessonResult(
        unit: widget.unit,
        activity: widget.activity,
        result: result,
        onRetry: () {
          setState(() => _result = null);
          _begin();
        },
      );
    }
    final s = _session(p), bank = content.questions(widget.unit, widget.activity, p.language);
    if (s == null || s.cursor >= bank.length) {
      if (s != null && !_completing) {
        _completing = true;
        WidgetsBinding.instance.addPostFrameCallback((_) => _complete());
      }
      return Center(child: UiText('جَارٍ تَجْهِيزُ الدَّرْسِ…', style: MidadType.body.style(color: t.inkMuted)));
    }

    // Soal dengar tanpa audio diganti soal arti (content.ts: listenFallback).
    final raw = bank[s.cursor], q = raw.listenFallback(LessonAudio.canPlay(content.recording(raw.audioKey ?? raw.word?.audioKey)));
    final response = s.cursor < s.answers.length ? s.answers[s.cursor] : null;
    final quiz = widget.activity.kind == ActivityKind.quiz, a = widget.activity;

    void answer(bool correct, bool skipped) {
      store.update((p) => content.answerQuestion(p, q, correct, skipped: skipped));
      if (!skipped) CompanionBus.emit(correct ? CompanionSignal.right : CompanionSignal.wrong);
      if (p.sound && !skipped) FeedbackSound.play(correct);
    }

    return Listener(
      onPointerDown: (_) => _activity.value++,
      child: Padding(
        padding: const EdgeInsets.fromLTRB(Space.s4, Space.s3, Space.s4, Space.s4),
        child: Column(crossAxisAlignment: CrossAxisAlignment.stretch, children: [
          LessonHeader(position: s.cursor, total: bank.length, onClose: () => context.go('/unit/${widget.unit.id}'), translationLocked: quiz || q.meaningTest, companion: true),
          // Tur sebelum soal dijawab: kerangka pelajaran dulu, lalu cara mengerjakan jenis soal ini; di kuis cukup aturan kuis.
          TourRequest('lesson', enabled: response == null && !quiz),
          TourRequest(_questionTour(q), enabled: response == null && !quiz),
          TourRequest('quiz', enabled: response == null && quiz),
          if (q.kind != QuestionKind.study && response == null) _IdleCompanion(key: ValueKey('idle-${q.id}'), activity: _activity),
          const SizedBox(height: Space.s2),
          Expanded(
            child: QuestionView(
              key: ValueKey(q.id),
              question: q,
              locked: response != null,
              quiz: quiz,
              hinted: s.hintAt == s.cursor,
              onAnswer: answer,
              onStudy: () => store.update((p) => content.advanceSession(content.answerQuestion(p, q, true))),
              heading: Column(crossAxisAlignment: CrossAxisAlignment.stretch, children: [
                Row(children: [
                  Expanded(
                    child: UiLine(
                      [a.title, if (a.session != null) Digits('· ${a.session}/3')],
                      style: MidadType.caption.style(color: t.inkMuted, size: 13),
                      translationStyle: MidadType.trSm.style(size: 12),
                    ),
                  ),
                  if (quiz) ...[
                    MidadIcon('lock', size: 14, color: t.inkMuted),
                    const SizedBox(width: Space.s1),
                    UiText('الْاِخْتِبَارُ', style: MidadType.caption.style(color: t.inkMuted, size: 13)),
                  ],
                ]),
                const SizedBox(height: Space.s1),
                TourTarget('q-prompt', child: Semantics(
                  header: true,
                  child: Bilingual(q.prompt, style: MidadType.titleMd.style(color: t.ink).copyWith(height: 1.65), translationStyle: MidadType.trSm.style(size: 14)),
                )),
                const SizedBox(height: Space.s2),
              ]),
              hint: response == null && !quiz && q.kind != QuestionKind.study ? _HintOffer(questionId: q.id, activity: _activity) : null,
              feedback: response == null
                  ? null
                  : _FeedbackPanel(question: q, answer: response, quiz: quiz, onContinue: () => store.update(content.advanceSession)),
            ),
          ),
        ]),
      ),
    );
  }
}

/// Tur jenis soal yang sedang dikerjakan (setara `questionTour` di Lesson.tsx).
String _questionTour(Question q) => q.reading != null
    ? 'q-reading'
    : switch (q.kind) {
        QuestionKind.listen => 'q-listen',
        QuestionKind.order => 'q-order',
        QuestionKind.speak => 'q-speak',
        QuestionKind.study => 'q-study',
        QuestionKind.choice => 'q-choice',
      };

/// Pengguna diam saat soal terbuka: teman belajar berpikir setelah 15 detik lalu tidur setelah 45 detik; sentuhan membangunkannya
/// (setara useIdleCompanion.ts). Tidak menggambar apa pun.
class _IdleCompanion extends StatefulWidget {
  const _IdleCompanion({super.key, required this.activity});
  final ValueNotifier<int> activity;

  @override
  State<_IdleCompanion> createState() => _IdleCompanionState();
}

class _IdleCompanionState extends State<_IdleCompanion> {
  Timer? _confused, _sleep;
  bool _signalled = false;

  @override
  void initState() {
    super.initState();
    widget.activity.addListener(_interact);
    _arm();
  }

  void _arm() {
    _confused?.cancel();
    _sleep?.cancel();
    _confused = Timer(const Duration(seconds: 15), () => _signal(CompanionSignal.confused));
    _sleep = Timer(const Duration(seconds: 45), () => _signal(CompanionSignal.sleep));
  }

  void _signal(CompanionSignal s) {
    _signalled = true;
    CompanionBus.emit(s);
  }

  void _interact() {
    if (_signalled) {
      _signalled = false;
      CompanionBus.emit(CompanionSignal.wake);
    }
    _arm();
  }

  @override
  void dispose() {
    widget.activity.removeListener(_interact);
    _confused?.cancel();
    _sleep?.cancel();
    if (_signalled) CompanionBus.emit(CompanionSignal.wake);
    super.dispose();
  }

  @override
  Widget build(BuildContext context) => const SizedBox.shrink();
}

/// Tawaran petunjuk: muncul setelah 20 detik tanpa sentuhan atau setelah dua kesalahan berturut-turut (setara HintOffer).
class _HintOffer extends StatefulWidget {
  const _HintOffer({required this.questionId, required this.activity});
  final String questionId;
  final ValueNotifier<int> activity;

  @override
  State<_HintOffer> createState() => _HintOfferState();
}

class _HintOfferState extends State<_HintOffer> {
  Timer? _timer;
  bool _idle = false;

  @override
  void initState() {
    super.initState();
    widget.activity.addListener(_restart);
    _restart();
  }

  @override
  void dispose() {
    _timer?.cancel();
    widget.activity.removeListener(_restart);
    super.dispose();
  }

  void _restart() {
    if (_idle) return;
    _timer?.cancel();
    _timer = Timer(const Duration(seconds: 20), () {
      if (mounted) setState(() => _idle = true);
    });
  }

  @override
  Widget build(BuildContext context) {
    final store = ProfileScope.of(context), p = store.profile, t = context.tokens, s = p.session;
    final used = s != null && s.hintAt == s.cursor;
    if (used) {
      return Container(
        margin: const EdgeInsets.symmetric(vertical: Space.s3),
        padding: const EdgeInsets.all(Space.s3),
        decoration: BoxDecoration(color: t.brandSoft, borderRadius: BorderRadius.circular(Radii.md)),
        child: Row(children: [
          const MidadIcon('drop', size: 18),
          const SizedBox(width: Space.s2),
          Expanded(child: UiText('نِصْفُ نِقَاطِ السُّؤَالِ مَعَ التَّلْمِيحِ', style: MidadType.caption.style(color: t.brandInk))),
        ]),
      );
    }
    if (!_idle && !hasRepeatedMistakes(s)) return const SizedBox.shrink();
    final left = availableHints(p);
    return TourTarget('q-hint', child: Column(mainAxisSize: MainAxisSize.min, crossAxisAlignment: CrossAxisAlignment.stretch, children: [
      const TourRequest('hint'),
      Container(
      margin: const EdgeInsets.symmetric(vertical: Space.s4),
      padding: const EdgeInsets.symmetric(horizontal: Space.s3, vertical: Space.s2),
      decoration: BoxDecoration(color: t.goldSoft, borderRadius: BorderRadius.circular(Radii.md)),
      child: Row(children: [
        const MascotView(size: 40, emote: 'think'),
        const SizedBox(width: Space.s2),
        Expanded(
          child: UiLine(['تَحْتَاجُ قَطْرَةً مِنَ الْمُسَاعَدَةِ؟', Digits(left)], style: MidadType.caption.style(color: t.ink, size: 13), translationStyle: MidadType.trSm.style(size: 12)),
        ),
        TextButton(
          onPressed: left > 0 ? () => store.update((p) => store.content.useHint(p)) : () => context.go('/profile'),
          child: UiText(left > 0 ? 'تَلْمِيحٌ' : 'قَطَرَاتٌ إِضَافِيَّةٌ', style: MidadType.label.style(color: t.brandInk, size: 15)),
        ),
      ]),
    ),
    ]));
  }
}

class _FeedbackPanel extends StatelessWidget {
  const _FeedbackPanel({required this.question, required this.answer, required this.quiz, required this.onContinue});
  final Question question;
  final Answer answer;
  final bool quiz;
  final VoidCallback onContinue;

  @override
  Widget build(BuildContext context) {
    final t = context.tokens, p = ProfileScope.of(context).profile, q = question;
    final skipped = answer.skipped, correct = answer.correct;
    final (bg, line, ink) = skipped
        ? (t.brandSoft, t.brand, t.brandInk)
        : correct
            ? (t.successSoft, t.success, t.successInk)
            : (t.dangerSoft, t.danger, t.dangerInk);
    final correctText = q.kind == QuestionKind.order || q.kind == QuestionKind.speak ? q.text?.ar : q.choices.where((c) => c.id == q.answer).firstOrNull?.text;
    final text = q.text;
    return Semantics(
      liveRegion: true,
      child: Container(
        padding: const EdgeInsets.all(Space.s3),
        decoration: BoxDecoration(color: bg, border: Border.all(color: line, width: 2), borderRadius: BorderRadius.circular(Radii.lg)),
        child: Column(crossAxisAlignment: CrossAxisAlignment.stretch, children: [
          ConstrainedBox(
            constraints: BoxConstraints(maxHeight: MediaQuery.sizeOf(context).height * .3),
            child: SingleChildScrollView(
              child: Row(children: [
                MidadIcon(skipped ? 'book' : correct ? 'check' : 'cross', size: 28, color: ink),
                const SizedBox(width: Space.s3),
                Expanded(
                  child: DefaultTextStyle.merge(
                    style: TextStyle(color: ink),
                    child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
                      UiText(skipped ? 'سَنُرَاجِعُهَا لَاحِقًا' : correct ? 'أَحْسَنْتَ!' : 'لَا بَأْسَ، نَتَعَلَّمُ مَعًا', style: MidadType.bodyLg.style(color: ink, weight: 700)),
                      if (!correct && !skipped) ...[
                        UiText('الْإِجَابَةُ الصَّحِيحَةُ:', style: MidadType.caption.style(color: ink)),
                        if (correctText != null)
                          Text(
                            correctText,
                            textDirection: q.meaningTest ? TextDirection.ltr : TextDirection.rtl,
                            style: q.meaningTest ? MidadType.trMd.style(color: ink, weight: 700) : MidadType.arSm.style(color: ink, size: 24),
                          ),
                        if (!quiz && text != null && text.tr(p.language) != correctText) Bilingual(Localized('', text.id, text.en), force: true),
                      ],
                      if (skipped) UiText('لَمْ تُحْتَسَبْ كَإِجَابَةٍ صَحِيحَةٍ', style: MidadType.caption.style(color: ink)),
                    ]),
                  ),
                ),
                const SizedBox(width: Space.s2),
                MascotView(size: 42, emote: correct ? 'cheer' : 'think'),
              ]),
            ),
          ),
          const SizedBox(height: Space.s2),
          MidadButton(
            expand: true,
            variant: correct ? ButtonVariant.success : skipped ? ButtonVariant.primary : ButtonVariant.danger,
            onPressed: onContinue,
            child: UiText(correct || skipped ? 'مُتَابَعَة' : 'فَهِمْتُ', align: TextAlign.center),
          ),
        ]),
      ),
    );
  }
}

class _LessonResult extends StatelessWidget {
  const _LessonResult({required this.unit, required this.activity, required this.result, required this.onRetry});
  final Unit unit;
  final Activity activity;
  final _Result result;
  final VoidCallback onRetry;

  @override
  Widget build(BuildContext context) {
    final store = ProfileScope.of(context), p = store.profile, content = store.content, t = context.tokens;
    final quiz = activity.kind == ActivityKind.quiz, passed = !quiz || result.score >= 80, reward = result.reward;
    final practiceTitle = result.score >= 80
        ? l('أَحْسَنْتَ!', 'Latihanmu bagus!', 'Well practiced!')
        : result.score >= 50
            ? l('نُوَاصِلُ التَّدَرُّبَ', 'Terus berlatih', 'Keep practicing')
            : l('نُرَاجِعُ مَعًا', 'Mari ulangi bersama', 'Let’s review together');
    final list = unit.activities, index = list.indexWhere((a) => a.id == activity.id);
    final next = index + 1 < list.length ? list[index + 1] : null;
    final reviews = content.pendingReviews(p, unit.id).length;
    final stars = reward?.stars ?? 0;

    return MidadPage(children: [
      UiText(quiz ? 'نَتِيجَةُ الْاِخْتِبَارِ' : 'خُطْوَةٌ جَدِيدَةٌ فِي الرِّحْلَةِ', align: TextAlign.center, style: MidadType.caption.style(color: t.brandInk, weight: 700)),
      const SizedBox(height: Space.s4),
      // Lulus kuis pertama kali: berlayar ke pelabuhan berikutnya. Lulus ulang: kendaraan di lingkaran. Selain itu: maskot.
      if (quiz && passed && reward != null && reward.firstPass)
        LevelUpTravel(level: unit.id + 1)
      else if (quiz && passed)
        Center(
          child: Container(
            width: 300,
            height: 300,
            alignment: Alignment.center,
            margin: const EdgeInsets.symmetric(vertical: Space.s6),
            decoration: BoxDecoration(color: t.brandSoft, shape: BoxShape.circle),
            child: Stack(clipBehavior: Clip.none, alignment: Alignment.center, children: [
              const VehicleView(width: 280),
              PositionedDirectional(top: 10, start: 5, child: Transform.rotate(angle: -.21, child: const MidadIcon('star'))),
              PositionedDirectional(bottom: 30, end: 0, child: Transform.rotate(angle: .21, child: const MidadIcon('star'))),
            ]),
          ),
        )
      else
        Center(child: MascotView(size: 200, emote: passed && result.score >= 80 ? 'cheer' : 'think')),
      const SizedBox(height: Space.s4),
      Bilingual(
        passed
            ? (quiz ? l('نَجَحْتَ فِي اخْتِبَارِ الْوَحْدَةِ!', 'Kamu lulus kuis wahdah!', 'You passed the unit quiz!') : practiceTitle)
            : l('نُحَاوِلُ مَرَّةً أُخْرَى', 'Mari mencoba lagi', 'Let’s try again'),
        align: TextAlign.center,
        style: MidadType.titleLg.style(color: t.ink),
      ),
      const TourRequest('result'),
      if (result.total > 0)
        TourTarget('result-accuracy', child: Padding(
          padding: const EdgeInsets.only(top: Space.s2),
          child: Bilingual(
            l('${result.correct} مِنْ ${result.total} إِجَابَاتٍ صَحِيحَةٍ', '${result.correct} dari ${result.total} jawaban benar', '${result.correct} of ${result.total} answers correct'),
            force: true,
            align: TextAlign.center,
            style: MidadType.body.style(color: t.ink),
          ),
        )),
      if (quiz) ...[
        const SizedBox(height: Space.s4),
        Center(child: NumberText('${result.score}%', color: t.brandInk, style: MidadType.display)),
        const SizedBox(height: Space.s3),
        Semantics(
          label: '$stars نُجُومٍ',
          excludeSemantics: true,
          child: Row(mainAxisAlignment: MainAxisAlignment.center, children: [
            for (var n = 1; n <= 3; n++)
              Padding(
                padding: const EdgeInsets.symmetric(horizontal: Space.s1),
                child: n <= stars
                    ? const MidadIcon('star', size: 36)
                    : const Opacity(opacity: .45, child: ColorFiltered(colorFilter: ColorFilter.matrix(_grayscale), child: MidadIcon('star', size: 36))),
              ),
          ]),
        ),
        const SizedBox(height: Space.s5),
        if (passed && reward != null && reward.firstPass)
          Wrap(alignment: WrapAlignment.center, spacing: Space.s3, runSpacing: Space.s3, children: [
            _RewardTile(icon: 'dates', value: '+${reward.dates}', label: 'تَمْرَةً'),
            const _RewardTile(icon: 'star', value: '+30', label: 'خِبْرَةٌ'),
            if (reward.skin != null) const _RewardTile(icon: 'wardrobe', value: 'لِبَاسُ الْبَحَّارِ', label: 'هَدِيَّتُكَ', valueIsText: true),
          ])
        else
          Bilingual(
            passed
                ? l('مُرَاجَعَةٌ رَائِعَةٌ! سَبَقَ أَنْ اسْتَلَمْتَ هَدِيَّةَ هَذِهِ الْوَحْدَةِ.', 'Ulangan yang bagus! Hadiah wahdah ini sudah pernah diterima.', 'Great review! You have already received this unit’s reward.')
                : l('تَحْتَاجُ إِلَى ٨٠٪ لِلنَّجَاحِ. رَاجِعْ هَذِهِ الْكَلِمَاتِ ثُمَّ حَاوِلْ مِنْ جَدِيدٍ.', 'Nilai lulus adalah 80%. Pelajari jawaban di bawah ini, lalu coba kembali.', 'The pass mark is 80%. Review the answers below, then try again.'),
            force: true,
            align: TextAlign.center,
            style: MidadType.body.style(color: t.inkMuted),
          ),
      ] else ...[
        const SizedBox(height: Space.s3),
        Bilingual(l('كُلُّ خُطْوَةٍ تَقْرِبُكَ مِنْ هَدَفِكَ.', 'Setiap langkah membawamu lebih dekat.', 'Every step brings you closer.'),
            align: TextAlign.center, style: MidadType.body.style(color: t.inkMuted)),
        const SizedBox(height: Space.s4),
        TourTarget('result-mastery', child: Center(child: UiLine([Digits(content.masteryPct(p, unit)), '% مُفْرَدَاتٌ مَحْفُوظَةٌ'], style: MidadType.caption.style(color: t.brandInk)))),
      ],
      const SizedBox(height: Space.s6),
      TourTarget('result-actions', child: Column(crossAxisAlignment: CrossAxisAlignment.stretch, children: [
        if (!passed)
          MidadButton(expand: true, onPressed: onRetry, child: const UiText('حَاوِلْ مَرَّةً أُخْرَى', align: TextAlign.center))
        else if (quiz)
          MidadButton(
            expand: true,
            onPressed: () => context.go(unit.id < content.units.length ? '/unit/${unit.id + 1}' : '/summary'),
            child: UiText(unit.id < content.units.length ? 'لِلْوَحْدَةِ التَّالِيَةِ' : 'حَصِيلَةُ رِحْلَتِي', align: TextAlign.center),
          )
        else if (next != null && content.isActivityUnlocked(p, unit, next.id))
          MidadButton(
            expand: true,
            onPressed: () => context.go('/unit/${unit.id}/lesson/${next.id}'),
            child: Bilingual(
              Localized('مُتَابَعَة', 'Berikutnya: ${next.title.id}${next.session != null ? ' ${next.session}/3' : ''}',
                  'Next: ${next.title.en}${next.session != null ? ' ${next.session}/3' : ''}'),
              force: true,
              align: TextAlign.center,
            ),
          ),
        const SizedBox(height: Space.s3),
        MidadButton(
          expand: true,
          variant: ButtonVariant.secondary,
          onPressed: () => context.go('/unit/${unit.id}'),
          child: Bilingual(l('إِلَى الْوَحْدَةِ', 'Ke wahdah', 'Back to unit'), force: true, align: TextAlign.center),
        ),
      ])),
      if (result.mistakes.isNotEmpty) ...[
        const SizedBox(height: Space.s5),
        TourTarget('result-mistakes', child: MidadCard(
          padding: const EdgeInsets.symmetric(horizontal: Space.s4, vertical: Space.s2),
          child: Disclosure(
            divider: false,
            summary: UiLine(['رَاجِعْ مَا فَاتَكَ', Digits('(${result.mistakes.length})')]),
            child: Column(crossAxisAlignment: CrossAxisAlignment.stretch, children: [
              for (final q in result.mistakes) _MistakeRow(question: q),
            ]),
          ),
        )),
      ],
      if (reviews > 0) ...[
        const SizedBox(height: Space.s4),
        TourTarget('result-review', child: MidadCard(
          onTap: () => context.go('/review'),
          borderColor: t.brandSoft,
          padding: const EdgeInsets.all(Space.s3),
          child: Row(children: [
            MidadIcon('repeat', color: t.brandInk),
            const SizedBox(width: Space.s3),
            Expanded(child: Bilingual(l('رَاجِعْ مَا فَاتَكَ', 'Latih kembali jawaban yang terlewat', 'Practice what you missed'), style: MidadType.label.style(color: t.ink))),
            NumberText(reviews, color: t.brandInk),
          ]),
        )),
      ],
      if (quiz && passed && unit.id == content.units.length) ...[
        const SizedBox(height: Space.s4),
        Bilingual(
          l('أَكْمَلْتَ مَحَطَّاتِ التَّجْرِبَةِ الثَّلَاثَ! الْمَزِيدُ فِي الطَّرِيقِ.', 'Tiga pelabuhan demo selesai! Kamu tetap bisa mengulang semua pelajaran.', 'All three demo ports completed! You can keep reviewing every lesson.'),
          force: true,
          align: TextAlign.center,
          style: MidadType.body.style(color: t.inkMuted),
        ),
      ],
    ]);
  }

  static const _grayscale = <double>[
    0.2126, 0.7152, 0.0722, 0, 0, //
    0.2126, 0.7152, 0.0722, 0, 0,
    0.2126, 0.7152, 0.0722, 0, 0,
    0, 0, 0, 1, 0,
  ];
}

class _RewardTile extends StatelessWidget {
  const _RewardTile({required this.icon, required this.value, required this.label, this.valueIsText = false});
  final String icon;
  final String value;
  final String label;
  final bool valueIsText;

  @override
  Widget build(BuildContext context) {
    final t = context.tokens;
    return ConstrainedBox(
      constraints: const BoxConstraints(minWidth: 112),
      child: MidadCard(
        padding: const EdgeInsets.symmetric(horizontal: Space.s3, vertical: Space.s4),
        child: Column(mainAxisSize: MainAxisSize.min, children: [
          MidadIcon(icon, size: 28),
          const SizedBox(height: Space.s1),
          valueIsText ? UiText(value, style: MidadType.label.style(color: t.ink)) : NumberText(value, color: t.ink, style: MidadType.numLg),
          UiText(label, style: MidadType.caption.style(color: t.inkMuted, size: 13)),
        ]),
      ),
    );
  }
}

class _MistakeRow extends StatelessWidget {
  const _MistakeRow({required this.question});
  final Question question;

  @override
  Widget build(BuildContext context) {
    final t = context.tokens, q = question;
    final answer = q.choices.where((c) => c.id == q.answer).firstOrNull?.text;
    return Container(
      padding: const EdgeInsets.symmetric(vertical: Space.s3),
      decoration: BoxDecoration(border: Border(bottom: BorderSide(color: t.line))),
      child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
        Text(q.text?.ar ?? q.prompt.ar, style: MidadType.arSm.style(color: t.ink, size: 24)),
        if (q.text != null) Bilingual(Localized('', q.text!.id, q.text!.en), force: true),
        if (answer != null) Text('✓ $answer', textDirection: q.meaningTest ? TextDirection.ltr : TextDirection.rtl, style: MidadType.body.style(color: t.successInk)),
        if (q.kind == QuestionKind.speak) UiText('تَدَرَّبْ عَلَيْهَا بِصَوْتِكَ', style: MidadType.caption.style(color: t.inkMuted)),
      ]),
    );
  }
}
