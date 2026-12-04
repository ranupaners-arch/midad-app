import 'package:go_router/go_router.dart';
import 'package:material_ui/material_ui.dart';

import '../data/profile_store.dart';
import '../domain/localized.dart';
import '../domain/progress.dart';
import '../theme/theme.dart';
import '../ui/bilingual.dart';
import '../ui/button.dart';
import '../ui/mascot_view.dart';
import '../ui/midad_icon.dart';
import '../ui/page.dart';
import '../ui/progress_bar.dart';
import '../ui/surface.dart';
import '../ui/ui_text.dart';

/// Ringkasan perjalanan setelah semua wahdah lulus, setara app/src/screens/Summary.tsx.
class SummaryScreen extends StatelessWidget {
  const SummaryScreen({super.key});

  @override
  Widget build(BuildContext context) {
    final store = ProfileScope.of(context), p = store.profile, content = store.content, t = context.tokens;
    final words = [for (final u in content.units) ...u.words];
    final mastered = words.where((w) => (p.mastery[w.idKey] ?? 0) >= 3).length;
    final reviews = content.pendingReviews(p).length;
    final remaining = content.units.where((u) => content.masteryPct(p, u) < 100).firstOrNull;

    Widget stat(String label, String value) => Expanded(
          child: Column(children: [
            UiText(label, align: TextAlign.center, style: MidadType.caption.style(color: t.inkMuted), translationStyle: MidadType.trSm.style(size: 12)),
            const SizedBox(height: Space.s2),
            NumberText(value, color: t.brandInk, style: MidadType.numLg),
          ]),
        );

    return MidadPage(children: [
      BackLink(label: 'رِحْلَتِي', onTap: () => context.go('/')),
      const SizedBox(height: Space.s3),
      const Center(child: MascotView(size: 170, emote: 'cheer')),
      const SizedBox(height: Space.s5),
      Bilingual(l('حَصِيلَةُ رِحْلَتِي', 'Hasil perjalananmu', 'Your journey so far'), align: TextAlign.center, style: MidadType.titleLg.style(color: t.ink)),
      const SizedBox(height: Space.s6),
      Container(
        padding: const EdgeInsets.symmetric(horizontal: Space.s2, vertical: Space.s4),
        decoration: BoxDecoration(border: Border.symmetric(horizontal: BorderSide(color: t.line, width: 2))),
        child: Row(crossAxisAlignment: CrossAxisAlignment.start, children: [
          stat('وَحَدَاتٌ مُكْتَمِلَةٌ', '${p.rewardedUnits.length}/${content.units.length}'),
          stat('كَلِمَاتٌ مَحْفُوظَةٌ', '$mastered/${words.length}'),
          stat('لِلْمُرَاجَعَةِ', '$reviews'),
        ]),
      ),
      const SizedBox(height: Space.s6),
      SectionHeading(l('نَتَائِجُ الْوَحَدَاتِ', 'Hasil per wahdah', 'Unit results')),
      const SizedBox(height: Space.s3),
      for (final unit in content.units) ...[
        MidadCard(
          padding: const EdgeInsets.all(Space.s5),
          child: Column(crossAxisAlignment: CrossAxisAlignment.stretch, children: [
            Row(children: [
              Container(
                width: 40,
                height: 40,
                alignment: Alignment.center,
                decoration: BoxDecoration(color: t.brandSoft, shape: BoxShape.circle),
                child: MidadIcon('check', color: t.brandInk),
              ),
              const SizedBox(width: Space.s3),
              Expanded(child: Bilingual(unit.title, style: MidadType.titleMd.style(color: t.ink), translationStyle: MidadType.trSm.style(size: 14))),
            ]),
            const SizedBox(height: Space.s5),
            Row(children: [
              Expanded(
                child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
                  UiText('أَفْضَلُ نَتِيجَةٍ', style: MidadType.caption.style(color: t.inkMuted)),
                  NumberText('${p.bestScores['${unit.id}'] ?? 0}%', color: t.ink, style: MidadType.numLg),
                ]),
              ),
              Expanded(
                child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
                  UiText('كَلِمَاتٌ مَحْفُوظَةٌ', style: MidadType.caption.style(color: t.inkMuted)),
                  NumberText('${unit.words.where((w) => (p.mastery[w.idKey] ?? 0) >= 3).length}/${unit.words.length}',
                      color: t.ink, style: MidadType.numLg),
                ]),
              ),
            ]),
            const SizedBox(height: Space.s4),
            ProgressBar(value: content.masteryPct(p, unit), label: 'إِتْقَانُ مُفْرَدَاتِ ${unit.title.ar}'),
            const SizedBox(height: Space.s2),
            Align(
              alignment: AlignmentDirectional.centerStart,
              child: TextButton(
                onPressed: () => context.go('/unit/${unit.id}'),
                child: Bilingual(l('رَاجِعْ هَذِهِ الْوَحْدَةَ', 'Ulangi wahdah ini', 'Review this unit'), style: MidadType.label.style(color: t.brandInk)),
              ),
            ),
          ]),
        ),
        const SizedBox(height: Space.s4),
      ],
      if (p.ownedSkins.contains('sailor')) ...[
        Container(
          padding: const EdgeInsets.all(Space.s5),
          decoration: BoxDecoration(color: t.goldSoft, borderRadius: BorderRadius.circular(Radii.lg)),
          child: Row(crossAxisAlignment: CrossAxisAlignment.start, children: [
            const MidadIcon('wardrobe'),
            const SizedBox(width: Space.s3),
            Expanded(
              child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
                Bilingual(l('لِبَاسُ الْبَحَّارِ لَكَ', 'Pakaian pelaut sudah menjadi milikmu', 'The sailor outfit is yours'), style: MidadType.titleMd.style(color: t.ink)),
                const SizedBox(height: Space.s3),
                MidadButton(variant: ButtonVariant.secondary, onPressed: () => context.go('/wardrobe'), child: const UiText('إِلَى رَفِيقِي')),
              ]),
            ),
          ]),
        ),
        const SizedBox(height: Space.s6),
      ],
      if (reviews > 0 || p.reviewSession != null) ...[
        MidadButton(
          expand: true,
          onPressed: () => context.go('/review'),
          child: Bilingual(l('رَاجِعْ مَا فَاتَكَ', 'Latih bagian yang terlewat', 'Practice what you missed'), align: TextAlign.center),
        ),
        const SizedBox(height: Space.s3),
      ],
      if (remaining != null) ...[
        MidadButton(
          expand: true,
          variant: ButtonVariant.secondary,
          onPressed: () => context.go('/unit/${remaining.id}/words'),
          child: Bilingual(l('أَكْمِلْ إِتْقَانَ الْمُفْرَدَاتِ', 'Lengkapi penguasaan kosakatamu', 'Keep mastering your vocabulary'), align: TextAlign.center),
        ),
        const SizedBox(height: Space.s3),
      ],
      MidadButton(expand: true, variant: ButtonVariant.secondary, onPressed: () => context.go('/'), child: const UiText('إِلَى رِحْلَتِي', align: TextAlign.center)),
    ]);
  }
}
