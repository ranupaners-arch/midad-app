import 'package:go_router/go_router.dart';
import 'package:material_ui/material_ui.dart';

import '../data/profile_store.dart';
import '../domain/content.dart';
import '../domain/localized.dart';
import '../domain/progress.dart';
import '../theme/theme.dart';
import '../ui/bilingual.dart';
import '../ui/button.dart';
import '../ui/companion.dart';
import '../ui/midad_icon.dart';
import '../ui/page.dart';
import '../ui/progress_bar.dart';
import '../ui/surface.dart';
import '../ui/ui_text.dart';
import '../ui/tour.dart';

/// Halaman Perjalanan (رِحْلَتِي), setara app/src/screens/Journey.tsx pada layar HP.
/// Peta stasiun bergambar (StationMap) menyusul di langkah peta; sementara memakai daftar stasiun seperti cadangan web.
class JourneyScreen extends StatelessWidget {
  const JourneyScreen({super.key});

  @override
  Widget build(BuildContext context) {
    final store = ProfileScope.of(context), p = store.profile, content = store.content, t = context.tokens;
    final saved = content.savedLessons(p), reviews = content.pendingReviews(p).length;
    final leg = content.route.first;
    return MidadPage(children: [
      const TourRequest('home'),
      Row(
        children: [
          Expanded(child: Bilingual(l('رِحْلَتِي', 'Perjalananku', 'My journey'), style: MidadType.titleLg.style(color: t.ink))),
          const TourTarget('map', child: _MapButton()),
        ],
      ),
      const SizedBox(height: Space.s2),
      Row(
        children: [
          Expanded(
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Text('A1', textDirection: TextDirection.ltr, style: MidadType.trSm.style(color: t.inkMuted, weight: 800)),
                Bilingual(leg.region, style: MidadType.titleMd.style(color: t.brandInk), translationStyle: MidadType.trSm.style()),
                Text('Jakarta → Muscat', textDirection: TextDirection.ltr, style: MidadType.trSm.style(color: t.brandInk, weight: 800)),
              ],
            ),
          ),
          const Companion(size: 96, bubbles: true),
        ],
      ),
      const SizedBox(height: Space.s3),
      if (content.allUnitsRewarded(p)) ...[
        MidadCard(
          onTap: () => context.go('/summary'),
          color: t.goldSoft,
          borderColor: t.goldStrong,
          padding: const EdgeInsets.all(Space.s5),
          child: Row(children: [
            const MidadIcon('trophy', size: 32),
            const SizedBox(width: Space.s4),
            Expanded(child: Bilingual(l('حَصِيلَةُ رِحْلَتِي', 'Ringkasan perjalanan', 'Journey summary'), style: MidadType.label.style(color: t.ink))),
          ]),
        ),
        const SizedBox(height: Space.s6),
      ],
      if (saved.isNotEmpty) ...[
        const SizedBox(height: Space.s3),
        _SavedLessons(saved: saved),
      ] else
        const _NextStep(),
      if (reviews > 0 || p.reviewSession != null) ...[
        const SizedBox(height: Space.s4),
        _ReviewCard(count: reviews, resuming: p.reviewSession != null),
      ],
      const SizedBox(height: Space.s8),
      SectionHeading(
        l('مَحَطَّاتُكَ الْأُولَى', 'Pelabuhan pertamamu', 'Your first ports'),
        trailing: NumberText('${p.rewardedUnits.length} / ${content.units.length}', color: t.inkMuted),
      ),
      const SizedBox(height: Space.s5),
      for (final (index, unit) in content.units.indexed) ...[
        _StationRow(unit: unit, index: index, port: index < leg.ports.length ? leg.ports[index] : ''),
        const SizedBox(height: Space.s3),
      ],
      if (content.curriculumTitles.length > content.units.length) _StationNext(title: content.curriculumTitles[content.units.length]),
    ]);
  }
}

class _MapButton extends StatelessWidget {
  const _MapButton();

  @override
  Widget build(BuildContext context) {
    final t = context.tokens;
    return Semantics(
      label: 'خَرِيطَةُ الرِّحْلَةِ',
      button: true,
      onTap: () => context.push('/map'),
      excludeSemantics: true,
      child: Material(
        color: t.surface200,
        borderRadius: BorderRadius.circular(Radii.lg),
        child: InkWell(
          borderRadius: BorderRadius.circular(Radii.lg),
          onTap: () => context.push('/map'),
          child: ConstrainedBox(
            constraints: const BoxConstraints(minWidth: Sizes.touchMin, minHeight: Sizes.touchMin),
            child: Padding(
              padding: const EdgeInsets.all(Space.s1),
              child: Column(mainAxisSize: MainAxisSize.min, children: [
                MidadIcon('globe', color: t.brandInk),
                UiText(
                  'الْخَرِيطَةُ',
                  align: TextAlign.center,
                  style: MidadType.caption.style(color: t.brandInk, weight: 700),
                  translationStyle: MidadType.trSm.style(color: t.brandInk, size: 12),
                ),
              ]),
            ),
          ),
        ),
      ),
    );
  }
}

/// Kartu lanjutan dengan ikon di kotak kecil (setara `.resume-card` dan `.review-card`).
class _ActionCard extends StatelessWidget {
  const _ActionCard({required this.icon, required this.iconBox, required this.iconColor, required this.color, required this.border, required this.child, required this.onTap, this.trailing});

  final String icon;
  final Color iconBox;
  final Color iconColor;
  final Color color;
  final Color border;
  final Widget child;
  final Widget? trailing;
  final VoidCallback onTap;

  @override
  Widget build(BuildContext context) {
    return MidadCard(
      onTap: onTap,
      color: color,
      borderColor: border,
      padding: const EdgeInsets.all(Space.s3),
      child: TranslationStyle(
        style: MidadType.trSm.style(),
        child: Row(children: [
          Container(
            padding: const EdgeInsets.all(Space.s2),
            decoration: BoxDecoration(color: iconBox, borderRadius: BorderRadius.circular(Radii.md)),
            child: MidadIcon(icon, color: iconColor),
          ),
          const SizedBox(width: Space.s3),
          Expanded(child: child),
          if (trailing != null) ...[const SizedBox(width: Space.s3), trailing!],
        ]),
      ),
    );
  }
}

class _SavedLessons extends StatelessWidget {
  const _SavedLessons({required this.saved});
  final List<SavedLesson> saved;

  @override
  Widget build(BuildContext context) {
    final t = context.tokens;
    return Column(crossAxisAlignment: CrossAxisAlignment.stretch, children: [
      SectionHeading(l('تَابِعْ مِنْ حَيْثُ تَوَقَّفْتَ', 'Lanjutkan belajarmu', 'Continue learning')),
      const SizedBox(height: Space.s4),
      _ResumeCard(lesson: saved.first),
      if (saved.length > 1) ...[
        const SizedBox(height: Space.s3),
        Disclosure(
          divider: false,
          summary: Row(children: [
            const Expanded(child: UiText('دُرُوسٌ أُخْرَى مَحْفُوظَةٌ')),
            NumberText(saved.length - 1, color: t.brandInk),
          ]),
          child: Column(children: [
            for (final lesson in saved.skip(1)) ...[_ResumeCard(lesson: lesson), const SizedBox(height: Space.s3)],
          ]),
        ),
      ],
    ]);
  }
}

class _ResumeCard extends StatelessWidget {
  const _ResumeCard({required this.lesson});
  final SavedLesson lesson;

  @override
  Widget build(BuildContext context) {
    final t = context.tokens, a = lesson.activity;
    final answered = lesson.session.answers.length > lesson.session.cursor;
    return _ActionCard(
      icon: 'repeat',
      iconBox: t.surface100,
      iconColor: t.goldStrong,
      color: t.goldSoft,
      border: t.gold,
      onTap: () => context.go('/unit/${lesson.unit.id}/lesson/${a.id}'),
      child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
        UiLine([lesson.unit.title, '·', a.title], style: MidadType.label.style(color: t.ink)),
        UiLine(
          [
            if (a.session != null) ...['الْجَلْسَةُ', Digits('${a.session}/3'), '·'],
            'السُّؤَالُ',
            Digits('${lesson.position}/${lesson.total}'),
            if (answered) '· إِجَابَتُكَ مَحْفُوظَةٌ',
          ],
          style: MidadType.caption.style(color: t.inkMuted),
        ),
        Bilingual(l('', 'Lanjutkan dari posisi terakhir', 'Continue where you left off')),
      ]),
    );
  }
}

/// Langkah pertama yang terbuka dan belum selesai, bila tidak ada pelajaran tersimpan.
class _NextStep extends StatelessWidget {
  const _NextStep();

  @override
  Widget build(BuildContext context) {
    final store = ProfileScope.of(context), p = store.profile, content = store.content, t = context.tokens;
    for (final unit in content.units) {
      final list = unit.activities;
      final index = list.indexWhere((a) => content.isActivityUnlocked(p, unit, a.id) && !p.completedActivities.contains(activityKey(unit.id, a.id)));
      if (index < 0) continue;
      final a = list[index];
      return Padding(
        padding: const EdgeInsets.only(top: Space.s3),
        child: Column(crossAxisAlignment: CrossAxisAlignment.stretch, children: [
          SectionHeading(l('الْخُطْوَةُ التَّالِيَةُ', 'Langkah berikutnya', 'Next step'), force: true),
          const SizedBox(height: Space.s4),
          _ActionCard(
            icon: 'compass',
            iconBox: t.surface100,
            iconColor: t.goldStrong,
            color: t.goldSoft,
            border: t.gold,
            onTap: () => context.go('/unit/${unit.id}/lesson/${a.id}'),
            child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
              UiLine([unit.title, '·', a.title, if (a.session != null) Digits('${a.session}/3')], style: MidadType.label.style(color: t.ink)),
              Bilingual(l('', 'Langkah ${index + 1} dari ${list.length} di wahdah ini', 'Step ${index + 1} of ${list.length} in this unit'), force: true),
            ]),
          ),
        ]),
      );
    }
    return const SizedBox.shrink();
  }
}

class _ReviewCard extends StatelessWidget {
  const _ReviewCard({required this.count, required this.resuming});
  final int count;
  final bool resuming;

  @override
  Widget build(BuildContext context) {
    final t = context.tokens;
    return _ActionCard(
      icon: 'book',
      iconBox: t.brandSoft,
      iconColor: t.brandInk,
      color: t.surface100,
      border: t.brandSoft,
      onTap: () => context.go('/review'),
      trailing: NumberText(count, color: t.brandInk),
      child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
        UiText(resuming ? 'تَابِعِ الْمُرَاجَعَةَ' : 'رَاجِعْ مَا فَاتَكَ', style: MidadType.label.style(color: t.ink)),
        Bilingual(l('', 'Jawaban salah dan latihan bicara yang tersimpan', 'Saved mistakes and speaking practice')),
      ]),
    );
  }
}

/// Satu wahdah di daftar stasiun (setara `StationSummary` di app/src/ui/StationList.tsx).
class _StationRow extends StatelessWidget {
  const _StationRow({required this.unit, required this.index, required this.port});
  final Unit unit;
  final int index;
  final String port;

  static const _ordinals = ['الْأُولَى', 'الثَّانِيَةُ', 'الثَّالِثَةُ'];

  @override
  Widget build(BuildContext context) {
    final store = ProfileScope.of(context), p = store.profile, content = store.content, t = context.tokens;
    final unlocked = content.isUnitUnlocked(p, unit.id), done = p.rewardedUnits.contains(unit.id);
    final total = unit.activities.length;
    final count = unit.activities.where((a) => p.completedActivities.contains(activityKey(unit.id, a.id))).length;
    final action = done ? 'مُرَاجَعَةٌ' : count > 0 ? 'مُتَابَعَة' : 'اِبْدَأْ';
    final ordinal = index < _ordinals.length ? _ordinals[index] : '${index + 1}';
    return MidadCard(
      color: unlocked ? t.surface100 : Colors.transparent,
      padding: const EdgeInsets.symmetric(horizontal: Space.s5, vertical: Space.s3),
      child: Column(crossAxisAlignment: CrossAxisAlignment.stretch, children: [
        Row(children: [
          Expanded(
            child: UiText('الْوَحْدَةُ $ordinal', style: MidadType.caption.style(color: t.inkMuted), translationStyle: MidadType.trSm.style(size: 12)),
          ),
          Text(port, textDirection: TextDirection.ltr, style: MidadType.trSm.style(color: t.inkMuted, size: 12, weight: 700)),
        ]),
        Bilingual(unit.title, style: MidadType.titleMd.style(color: t.ink), translationStyle: MidadType.trSm.style(size: 14)),
        const SizedBox(height: Space.s2),
        if (unlocked) ...[
          ProgressBar(value: count / total * 100, height: 7, label: 'تَقَدُّمُ الْوَحْدَةِ ${unit.id}'),
          const SizedBox(height: Space.s3),
          TourTarget(
            index == 0 ? 'start' : 'station-${unit.id}',
            // Hanya wahdah yang sedang dikerjakan memakai tombol utama; wahdah yang sudah lulus memakai tombol sekunder.
            child: MidadButton(
              expand: true,
              variant: done ? ButtonVariant.secondary : ButtonVariant.primary,
              onPressed: () => context.go('/unit/${unit.id}'),
              child: Row(children: [
                Expanded(child: UiText(action, translationStyle: MidadType.trSm.style(size: 12))),
                NumberText('$count/$total', color: done ? t.brandInk : t.onBrand),
              ]),
            ),
          ),
        ] else
          UiText('أَكْمِلِ الْوَحْدَةَ السَّابِقَةَ', style: MidadType.caption.style(color: t.inkMuted), translationStyle: MidadType.trSm.style(size: 12)),
      ]),
    );
  }
}

/// Wahdah berikutnya di kurikulum yang belum tersedia.
class _StationNext extends StatelessWidget {
  const _StationNext({required this.title});
  final String title;

  @override
  Widget build(BuildContext context) {
    final t = context.tokens;
    return Padding(
      padding: const EdgeInsets.symmetric(vertical: Space.s3),
      child: Row(children: [
        MidadIcon('lock', color: t.inkMuted),
        const SizedBox(width: Space.s3),
        Expanded(
          child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
            UiText(title, style: MidadType.label.style(color: t.inkMuted), translationStyle: const TextStyle(fontSize: 12, height: 1.4)),
            UiText('قَرِيبًا · الْوَحْدَةُ الرَّابِعَةُ', style: MidadType.caption.style(color: t.inkMuted), translationStyle: const TextStyle(fontSize: 12, height: 1.4)),
          ]),
        ),
      ]),
    );
  }
}
