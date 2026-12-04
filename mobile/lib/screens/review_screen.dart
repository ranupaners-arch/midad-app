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
import '../ui/lesson_audio.dart';
import '../ui/lesson_header.dart';
import '../ui/mascot_view.dart';
import '../ui/midad_icon.dart';
import '../ui/page.dart';
import '../ui/question_view.dart';
import '../ui/surface.dart';
import '../ui/ui_text.dart';
import '../ui/tour.dart';

/// Halaman Ulangan, setara app/src/screens/Review.tsx: daftar soal yang salah atau bicara yang dilewati,
/// sesi ulangan memakai [QuestionView], lalu ringkasan. Ulangan tidak mengubah nilai kuis.
class ReviewScreen extends StatefulWidget {
  const ReviewScreen({super.key});

  @override
  State<ReviewScreen> createState() => _ReviewScreenState();
}

class _ReviewScreenState extends State<ReviewScreen> {
  bool? _started;
  ({int total, int correct})? _result;
  bool _completing = false;

  void _start() {
    final store = ProfileScope.of(context);
    store.update(store.content.beginReview);
    setState(() {
      _result = null;
      _started = true;
    });
  }

  void _complete() {
    if (!mounted || _result != null) return;
    final store = ProfileScope.of(context), s = store.profile.reviewSession;
    _completing = false;
    if (s == null || s.cursor < s.questionIds.length) return;
    setState(() => _result = (total: s.questionIds.length, correct: s.answers.where((a) => a.correct && !a.skipped).length));
    store.update(store.content.completeReview);
  }

  @override
  Widget build(BuildContext context) {
    final store = ProfileScope.of(context), p = store.profile, content = store.content, t = context.tokens;
    final session = p.reviewSession, pending = content.pendingReviews(p);
    final started = _started ??= session != null;
    final result = _result;

    if (result != null) {
      return MidadPage(children: [
        const Center(child: MascotView(size: 160, emote: 'cheer')),
        const SizedBox(height: Space.s4),
        Bilingual(l('مُرَاجَعَةٌ رَائِعَةٌ!', 'Pengulangan selesai!', 'Review completed!'), align: TextAlign.center, style: MidadType.titleLg.style(color: t.ink)),
        const SizedBox(height: Space.s5),
        Center(child: NumberText('${result.correct} / ${result.total}', color: t.brandInk, style: MidadType.display)),
        const SizedBox(height: Space.s5),
        Bilingual(
          l('مَا أَجَبْتَ عَنْهُ بِصَوَابٍ خَرَجَ مِنَ الْقَائِمَةِ. وَمَا بَقِيَ سَنُرَاجِعُهُ مَعًا.',
              'Jawaban yang benar sudah dikeluarkan dari daftar. Jawaban salah dan latihan bicara yang dilewati tetap tersimpan untuk latihan berikutnya.',
              'Correct answers have left your review list. Mistakes and skipped speaking segments stay saved for your next review.'),
          force: true,
          align: TextAlign.center,
          style: MidadType.body.style(color: t.inkMuted),
        ),
        const SizedBox(height: Space.s5),
        Center(child: UiLine([Digits(pending.length), 'لِلْمُرَاجَعَةِ'], style: MidadType.caption.style(color: t.brandInk))),
        const SizedBox(height: Space.s6),
        if (pending.isNotEmpty) ...[
          MidadButton(expand: true, onPressed: _start, child: const UiText('مُرَاجَعَةٌ أُخْرَى', align: TextAlign.center)),
          const SizedBox(height: Space.s3),
        ],
        MidadButton(expand: true, variant: ButtonVariant.secondary, onPressed: () => context.go('/'), child: const UiText('إِلَى رِحْلَتِي', align: TextAlign.center)),
      ]);
    }

    if (session == null || !started) return _ReviewIntro(pending: pending, resuming: session != null, onStart: _start);

    if (session.cursor >= session.questionIds.length) {
      if (!_completing) {
        _completing = true;
        WidgetsBinding.instance.addPostFrameCallback((_) => _complete());
      }
      return Center(child: UiText('جَارٍ تَجْهِيزُ الْمُرَاجَعَةِ…', style: MidadType.body.style(color: t.inkMuted)));
    }
    final source = content.source(session.questionIds[session.cursor], p.language);
    if (source == null) return Center(child: UiText('جَارٍ تَجْهِيزُ الْمُرَاجَعَةِ…', style: MidadType.body.style(color: t.inkMuted)));
    final raw = source.question, q = raw.listenFallback(LessonAudio.canPlay(content.recording(raw.audioKey ?? raw.word?.audioKey)));
    final response = session.cursor < session.answers.length ? session.answers[session.cursor] : null;
    final unit = content.unit(source.unitId)!;

    return Padding(
      padding: const EdgeInsets.fromLTRB(Space.s4, Space.s3, Space.s4, Space.s4),
      child: Column(crossAxisAlignment: CrossAxisAlignment.stretch, children: [
        LessonHeader(
          position: session.cursor,
          total: session.questionIds.length,
          onClose: () => context.go('/'),
          translationLocked: q.meaningTest,
          closeLabel: 'حِفْظُ الْمُرَاجَعَةِ وَالْعَوْدَةُ',
          progressLabel: 'تَقَدُّمُ الْمُرَاجَعَةِ',
        ),
        const SizedBox(height: Space.s2),
        Expanded(
          child: QuestionView(
            key: ValueKey(q.id),
            question: q,
            locked: response != null,
            quiz: false,
            hinted: false,
            onAnswer: (correct, skipped) {
              store.update((p) => content.answerReview(p, q.id, correct, skipped: skipped));
              if (p.sound && !skipped) FeedbackSound.play(correct);
            },
            heading: Column(crossAxisAlignment: CrossAxisAlignment.stretch, children: [
              UiLine(['الْمُرَاجَعَةُ ·', unit.title], style: MidadType.caption.style(color: t.inkMuted, size: 13), translationStyle: MidadType.trSm.style(size: 12)),
              const SizedBox(height: Space.s1),
              Semantics(
                header: true,
                child: Bilingual(q.prompt, style: MidadType.titleMd.style(color: t.ink).copyWith(height: 1.65), translationStyle: MidadType.trSm.style(size: 14)),
              ),
              const SizedBox(height: Space.s2),
            ]),
            feedback: response == null ? null : _ReviewFeedback(question: q, answer: response, onContinue: () => store.update(content.advanceReview)),
          ),
        ),
      ]),
    );
  }
}

class _ReviewIntro extends StatelessWidget {
  const _ReviewIntro({required this.pending, required this.resuming, required this.onStart});
  final List<QuestionSource> pending;
  final bool resuming;
  final VoidCallback onStart;

  @override
  Widget build(BuildContext context) {
    final store = ProfileScope.of(context), p = store.profile, content = store.content, t = context.tokens;
    return MidadPage(children: [
      TourRequest('review', enabled: pending.isNotEmpty || resuming),
      BackLink(label: 'رِحْلَتِي', onTap: () => context.go('/')),
      UiText('قَطْرَةٌ أُخْرَى مِنَ الْإِتْقَانِ', style: MidadType.caption.style(color: t.brandInk, weight: 700)),
      Bilingual(l('رَاجِعْ مَا فَاتَكَ', 'Ulangi yang terlewat', 'Review what you missed'), style: MidadType.titleLg.style(color: t.ink)),
      const SizedBox(height: Space.s4),
      TourTarget('review-intro', child: Bilingual(
        l('أَسْئِلَةٌ مِنْ دُرُوسِكَ، وَمَقَاطِعُ لِلتَّدَرُّبِ عَلَى النُّطْقِ. لَا تَتَغَيَّرُ نَتِيجَةُ الْاِخْتِبَارِ بِالْمُرَاجَعَةِ.',
            'Latih kembali jawaban salah dan bagian bicara yang dilewati. Pengulangan ini tidak mengubah nilai kuis atau memberikan hadiah kuis.',
            'Practice mistakes and skipped speaking segments. Reviewing does not change exam scores or grant exam rewards.'),
        style: MidadType.body.style(color: t.inkMuted),
      )),
      const SizedBox(height: Space.s6),
      if (pending.isEmpty && !resuming) ...[
        const Center(child: MascotView(size: 120, emote: 'cheer')),
        const SizedBox(height: Space.s4),
        Bilingual(
          l('لَيْسَتْ هُنَاكَ أَسْئِلَةٌ مُؤَجَّلَةٌ. تَابِعْ رِحْلَتَكَ!', 'Belum ada jawaban yang perlu diulang. Lanjutkan perjalananmu!', 'No questions are waiting for review. Continue your journey!'),
          force: true,
          align: TextAlign.center,
          style: MidadType.body.style(color: t.ink),
        ),
        const SizedBox(height: Space.s5),
        MidadButton(expand: true, onPressed: () => context.go('/'), child: const UiText('إِلَى رِحْلَتِي', align: TextAlign.center)),
      ] else ...[
        Container(
          padding: const EdgeInsets.all(Space.s5),
          decoration: BoxDecoration(color: t.brandSoft, borderRadius: BorderRadius.circular(Radii.lg)),
          child: Row(children: [
            MidadIcon('repeat', color: t.brandInk),
            const SizedBox(width: Space.s3),
            NumberText(pending.length, color: t.brandInk, style: MidadType.numLg),
            const SizedBox(width: Space.s3),
            UiText('لِلْمُرَاجَعَةِ', style: MidadType.body.style(color: t.brandInk)),
          ]),
        ),
        const SizedBox(height: Space.s5),
        TourTarget('review-start', child: MidadButton(expand: true, onPressed: onStart, child: UiText(resuming ? 'تَابِعِ الْمُرَاجَعَةَ' : 'اِبْدَأِ الْمُرَاجَعَةَ', align: TextAlign.center))),
        const SizedBox(height: Space.s5),
        for (final (i, source) in pending.indexed) ...[
          TourTarget(i == 0 ? 'review-list' : 'review-${source.question.id}', child: MidadCard(
            padding: const EdgeInsets.all(Space.s4),
            child: Column(crossAxisAlignment: CrossAxisAlignment.stretch, children: [
              Row(children: [
                MidadIcon(source.question.kind == QuestionKind.speak ? 'mic' : 'book', size: 18, color: t.brandInk),
                const SizedBox(width: Space.s2),
                Expanded(child: Bilingual(content.unit(source.unitId)!.title, style: MidadType.caption.style(color: t.brandInk), translationStyle: MidadType.trSm.style(size: 12))),
                UiText(p.reviews[source.question.id]?.reason == 'speech-skipped' ? 'نُطْقٌ مُؤَجَّلٌ' : 'مُرَاجَعَةٌ', style: MidadType.caption.style(color: t.inkMuted)),
              ]),
              const SizedBox(height: Space.s2),
              Bilingual(source.question.text ?? source.question.prompt, style: MidadType.arSm.style(color: t.ink, size: 24)),
            ]),
          )),
          const SizedBox(height: Space.s3),
        ],
      ],
    ]);
  }
}

class _ReviewFeedback extends StatelessWidget {
  const _ReviewFeedback({required this.question, required this.answer, required this.onContinue});
  final Question question;
  final Answer answer;
  final VoidCallback onContinue;

  @override
  Widget build(BuildContext context) {
    final t = context.tokens, q = question;
    final (bg, line, ink) = answer.skipped
        ? (t.brandSoft, t.brand, t.brandInk)
        : answer.correct
            ? (t.successSoft, t.success, t.successInk)
            : (t.dangerSoft, t.danger, t.dangerInk);
    final correctText = q.kind == QuestionKind.order || q.kind == QuestionKind.speak ? q.text?.ar : q.choices.where((c) => c.id == q.answer).firstOrNull?.text;
    return Semantics(
      liveRegion: true,
      child: Container(
        padding: const EdgeInsets.all(Space.s3),
        decoration: BoxDecoration(color: bg, border: Border.all(color: line, width: 2), borderRadius: BorderRadius.circular(Radii.lg)),
        child: Column(crossAxisAlignment: CrossAxisAlignment.stretch, children: [
          ConstrainedBox(
            constraints: BoxConstraints(maxHeight: MediaQuery.sizeOf(context).height * .3),
            child: SingleChildScrollView(
              child: Row(crossAxisAlignment: CrossAxisAlignment.start, children: [
                MidadIcon(answer.correct ? 'check' : 'book', size: 28, color: ink),
                const SizedBox(width: Space.s3),
                Expanded(
                  child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
                    UiText(answer.correct ? 'أَحْسَنْتَ! تَمَّتْ مُرَاجَعَتُهَا' : 'بَقِيَتْ لِلْمُرَاجَعَةِ', style: MidadType.bodyLg.style(color: ink, weight: 700)),
                    if (!answer.correct && !answer.skipped) ...[
                      UiText('الْإِجَابَةُ الصَّحِيحَةُ:', style: MidadType.caption.style(color: ink)),
                      if (correctText != null)
                        Text(correctText,
                            textDirection: q.meaningTest ? TextDirection.ltr : TextDirection.rtl,
                            style: q.meaningTest ? MidadType.trMd.style(color: ink, weight: 700) : MidadType.arSm.style(color: ink, size: 24)),
                      if (q.text != null) Bilingual(Localized('', q.text!.id, q.text!.en), force: true),
                    ],
                    if (answer.skipped) UiText('تَبْقَى فِي الْقَائِمَةِ حَتَّى تَتَدَرَّبَ عَلَيْهَا', style: MidadType.caption.style(color: ink)),
                  ]),
                ),
              ]),
            ),
          ),
          const SizedBox(height: Space.s2),
          MidadButton(
            expand: true,
            variant: answer.correct ? ButtonVariant.success : ButtonVariant.secondary,
            onPressed: onContinue,
            child: const UiText('مُتَابَعَة', align: TextAlign.center),
          ),
        ]),
      ),
    );
  }
}
