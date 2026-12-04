import 'package:go_router/go_router.dart';
import 'package:material_ui/material_ui.dart';

import '../data/profile_store.dart';
import '../domain/content.dart';
import '../domain/localized.dart';
import '../domain/progress.dart';
import '../theme/theme.dart';
import '../ui/bilingual.dart';
import '../ui/button.dart';
import '../ui/dialog.dart';
import '../ui/mascot_view.dart';
import '../ui/midad_icon.dart';
import '../ui/page.dart';
import '../ui/progress_bar.dart';
import '../ui/surface.dart';
import '../ui/tour.dart';
import '../ui/ui_text.dart';

/// Catatan bahasa per wahdah, sama dengan `languageNotes` di app/src/screens/Unit.tsx.
final _languageNotes = {
  1: l(
    '«مَسَاءُ الْخَيْرِ» تَحِيَّةُ الْمَسَاءِ، وَ«تُصْبِحُ عَلَى خَيْرٍ» تُقَالُ قَبْلَ النَّوْمِ. فِي «حَالُكَ» وَ«حَالُكِ» تَدُلُّ النِّهَايَةُ عَلَى مَنْ تُخَاطِبُهُ. وَ«آسِفٌ» أَوْ «آسِفَةٌ» تَدُلُّ عَلَى مَنْ يَعْتَذِرُ.',
    'مَسَاءُ الْخَيْرِ adalah sapaan sore atau malam. تُصْبِحُ عَلَى خَيْرٍ diucapkan sebelum tidur. Akhiran ـكَ dan ـكِ pada حَالُكَ dan حَالُكِ mengikuti lawan bicara. Pilihan آسِفٌ atau آسِفَةٌ mengikuti orang yang meminta maaf.',
    'Use مَسَاءُ الْخَيْرِ to greet someone in the evening and تُصْبِحُ عَلَى خَيْرٍ before sleep. The endings in حَالُكَ and حَالُكِ mark who you are speaking to. The forms آسِفٌ and آسِفَةٌ mark who is apologizing.',
  ),
  3: l(
    'نَقُولُ: عُمْرِي عِشْرُونَ سَنَةً، وَرَقْمُ غُرْفَتِي اثْنَا عَشَرَ. وَنَقْرَأُ رَقْمَ الْهَاتِفِ رَقْمًا رَقْمًا.',
    'Umur: dua puluh tahun. Nomor kamar: dua belas. Untuk nomor telepon, baca tiap digit secara terpisah. Misalnya, 84061 dibaca delapan, empat, nol, enam, satu.',
    'Age: twenty years. Room number: twelve. Read a phone number one digit at a time. For example, 84061 is eight, four, zero, six, one.',
  ),
};

const _activityIcons = {
  ActivityKind.vocabulary: 'book',
  ActivityKind.pattern: 'pen',
  ActivityKind.dialogue: 'greeting',
  ActivityKind.reading: 'book',
  ActivityKind.practice: 'compass',
  ActivityKind.quiz: 'trophy',
};
const _sessionLabels = ['الْجَلْسَةُ الْأُولَى', 'الْجَلْسَةُ الثَّانِيَةُ', 'الْجَلْسَةُ الثَّالِثَةُ'];
const _chestItems = ['فَانُوسٌ', 'طَاقِيَّةٌ', 'وِشَاحٌ'];

/// Halaman Wahdah, setara app/src/screens/Unit.tsx: penguasaan kosakata, tombol mulai, daftar langkah, peti harta, dan catatan.
class UnitScreen extends StatelessWidget {
  const UnitScreen({super.key, required this.unit});

  final Unit unit;

  @override
  Widget build(BuildContext context) {
    final store = ProfileScope.of(context), p = store.profile, content = store.content, t = context.tokens;
    final list = unit.activities, pct = content.masteryPct(p, unit);
    bool unlocked(Activity a) => content.isActivityUnlocked(p, unit, a.id);
    bool done(Activity a) => p.completedActivities.contains(activityKey(unit.id, a.id));
    final next = list.where((a) => unlocked(a) && content.lessonCheckpoint(p, unit.id, a.id) != null).firstOrNull ??
        list.where((a) => unlocked(a) && !done(a)).firstOrNull ??
        list.first;
    final continuing = content.lessonCheckpoint(p, unit.id, next.id) != null || p.completedActivities.any((k) => k.startsWith('u${unit.id}:'));
    final mastered = unit.words.where((w) => (p.mastery[w.idKey] ?? 0) >= 3).length;
    final note = _languageNotes[unit.id];

    return MidadPage(children: [
      const TourRequest('unit'),
      BackLink(label: 'رِحْلَتِي', onTap: () => context.go('/')),
      UiLine(['الْوَحْدَةُ', Digits(unit.id), '·', Digits('A1')], style: MidadType.caption.style(color: t.brandInk, weight: 700)),
      Bilingual(unit.title, style: MidadType.titleLg.style(color: t.ink)),
      const SizedBox(height: Space.s4),
      TourTarget('unit-mastery', child: Container(
        padding: const EdgeInsets.symmetric(horizontal: Space.s3, vertical: Space.s3),
        decoration: BoxDecoration(color: t.brandSoft, borderRadius: BorderRadius.circular(Radii.lg)),
        child: Row(children: [
          MascotView(size: 52, emote: pct >= 80 ? 'cheer' : 'think'),
          const SizedBox(width: Space.s2),
          Expanded(
            child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
              Bilingual(l('إِتْقَانُ الْمُفْرَدَاتِ', 'Penguasaan kosakata', 'Vocabulary mastery'),
                  style: MidadType.label.style(color: t.brandInk), translationStyle: MidadType.trSm.style()),
              const SizedBox(height: Space.s1),
              UiLine([Digits('$mastered/${unit.words.length}'), 'كَلِمَةً مَحْفُوظَةً'], style: MidadType.caption.style(color: t.inkMuted)),
              const SizedBox(height: Space.s2),
              ProgressBar(value: pct, label: 'نِسْبَةُ الْمُفْرَدَاتِ الْمَحْفُوظَةِ'),
            ]),
          ),
        ]),
      )),
      const SizedBox(height: Space.s4),
      TourTarget('unit-start', child: MidadButton(
        expand: true,
        onPressed: () => context.go('/unit/${unit.id}/lesson/${next.id}'),
        child: Bilingual(
          continuing ? l('تَابِعِ التَّعَلُّمَ', 'Lanjutkan belajar', 'Continue learning') : l('اِبْدَأِ التَّعَلُّمَ', 'Mulai belajar', 'Start learning'),
          align: TextAlign.center,
        ),
      )),
      const SizedBox(height: Space.s5),
      for (final (index, a) in list.indexed) ...[
        TourTarget(
          index == 0 ? 'unit-first-activity' : 'activity-${a.id}',
          child: _ActivityCard(unit: unit, activity: a, unlocked: unlocked(a), done: done(a), checkpoint: content.lessonCheckpoint(p, unit.id, a.id) != null),
        ),
        if (a.kind == ActivityKind.dialogue) TourTarget('unit-chest', child: _ChestCard(unit: unit)),
        if (index == list.length - 2)
          TourTarget('unit-quiz', child: Padding(
            padding: const EdgeInsets.fromLTRB(Space.s2, Space.s2, Space.s2, Space.s2),
            child: Bilingual(
              l('أَكْمِلِ الْخُطُوَاتِ، وَاحْفَظْ ٨٠٪ مِنَ الْمُفْرَدَاتِ لِفَتْحِ الْاِخْتِبَارِ. الْكَلِمَةُ تَحْتَاجُ ثَلَاثَ إِجَابَاتٍ صَحِيحَةٍ.',
                  'Selesaikan semua langkah dan kuasai 80% kosakata untuk membuka kuis. Setiap kata perlu tiga jawaban benar. Ulangi sesi kosakata untuk memperbaiki kata yang terlewat.',
                  'Finish all steps and master 80% of the vocabulary to unlock the quiz. Each word needs three correct answers. Revisit vocabulary sessions to review missed words.'),
              style: MidadType.caption.style(color: t.inkMuted),
            ),
          )),
        const SizedBox(height: Space.s4),
      ],
      TourTarget('unit-words', child: MidadCard(
        onTap: () => context.go('/unit/${unit.id}/words'),
        radius: Radii.lg,
        padding: const EdgeInsets.symmetric(horizontal: Space.s4, vertical: Space.s3),
        child: Row(children: [
          MidadIcon('book', color: t.brandInk),
          const SizedBox(width: Space.s3),
          Expanded(
            child: Bilingual(l('مُفْرَدَاتُ هَذِهِ الْوَحْدَةِ', 'Kosakata dan penguasaan wahdah ini', 'This unit’s vocabulary and mastery'),
                style: MidadType.body.style(color: t.brandInk), translationStyle: MidadType.trSm.style()),
          ),
          NumberText(unit.words.length, color: t.brandInk),
        ]),
      )),
      const SizedBox(height: Space.s6),
      Disclosure(
        summary: Bilingual(l('مَا سَأَتَعَلَّمُهُ', 'Tujuan belajar', 'Learning goals'), translationStyle: MidadType.trSm.style()),
        child: Bilingual(unit.subtitle, style: MidadType.body.style(color: t.inkMuted)),
      ),
      if (note != null)
        Disclosure(
          summary: Bilingual(l('مُلَاحَظَةٌ لُغَوِيَّةٌ', 'Catatan bahasa', 'Language note'), translationStyle: MidadType.trSm.style()),
          child: Bilingual(note, style: MidadType.body.style(color: t.inkMuted)),
        ),
    ]);
  }
}

class _ActivityCard extends StatelessWidget {
  const _ActivityCard({required this.unit, required this.activity, required this.unlocked, required this.done, required this.checkpoint});

  final Unit unit;
  final Activity activity;
  final bool unlocked;
  final bool done;
  final bool checkpoint;

  @override
  Widget build(BuildContext context) {
    final t = context.tokens, a = activity;
    // Gembok memakai inkMuted (5,3:1 di atas surface200); inkSubtle hanya 2,7:1.
    final (iconBox, iconColor) = !unlocked ? (t.surface200, t.inkMuted) : done ? (t.goldSoft, t.goldStrong) : (t.brandSoft, t.brandInk);
    final icon = checkpoint ? 'repeat' : done ? 'check' : unlocked ? _activityIcons[a.kind]! : 'lock';
    final detail = switch (a.kind) {
      _ when a.words.isNotEmpty => <Object>[Digits(a.words.length), 'كَلِمَاتٍ · تَعَلُّمٌ وَمُرَاجَعَةٌ'],
      ActivityKind.quiz => <Object>['١٠ أَسْئِلَةٍ · النَّجَاحُ مِنْ ٨٠٪'],
      ActivityKind.dialogue => <Object>['اُنْظُرْ، وَاسْتَمِعْ، وَأَعِدْ'],
      ActivityKind.reading => <Object>['اِقْرَأْ وَافْهَمْ'],
      _ => <Object>['خُطْوَةٌ نَحْوَ الْإِتْقَانِ'],
    };
    // Langkah terkunci diumumkan sebagai nonaktif dengan keterangan «مُقْفَلٌ», bukan hanya lewat warna dan gembok.
    return Semantics(
      enabled: unlocked,
      hint: unlocked ? null : 'مُقْفَلٌ',
      child: MidadCard(
      onTap: unlocked ? () => context.go('/unit/${unit.id}/lesson/${a.id}') : null,
      color: unlocked ? t.surface100 : Colors.transparent,
      edge: unlocked ? t.edgeCard : null,
      padding: const EdgeInsets.symmetric(horizontal: Space.s3, vertical: Space.s4),
      child: TranslationStyle(
        style: MidadType.trSm.style(),
        child: Row(children: [
          Container(
            width: Sizes.touchMin,
            height: Sizes.touchMin,
            alignment: Alignment.center,
            decoration: BoxDecoration(color: iconBox, borderRadius: BorderRadius.circular(Radii.md)),
            child: MidadIcon(icon, size: MidadIcon.isPicture(icon) ? 32 : 24, color: iconColor),
          ),
          const SizedBox(width: Space.s3),
          Expanded(
            child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
              UiLine(
                [a.title, if (a.session != null) ...['·', _sessionLabels[a.session! - 1]]],
                style: MidadType.label.style(color: unlocked ? t.ink : t.inkMuted),
              ),
              const SizedBox(height: Space.s1),
              UiLine(detail, style: MidadType.caption.style(color: t.inkMuted)),
              if (checkpoint) ...[
                const SizedBox(height: Space.s2),
                UiText('تَقَدُّمُكَ مَحْفُوظٌ', style: MidadType.caption.style(color: t.brandInk)),
              ],
            ]),
          ),
        ]),
      ),
      ),
    );
  }
}

/// Peti harta setelah percakapan: terbuka sekali dan memberi 10 kurma serta satu aksesori.
class _ChestCard extends StatelessWidget {
  const _ChestCard({required this.unit});
  final Unit unit;

  @override
  Widget build(BuildContext context) {
    final store = ProfileScope.of(context), p = store.profile, t = context.tokens;
    final available = p.completedActivities.contains(activityKey(unit.id, 'dialogue'));
    final claimed = p.chestRewards.containsKey('${unit.id}');
    return Padding(
      padding: const EdgeInsets.fromLTRB(Space.s3, Space.s5, Space.s3, Space.s1),
      child: MidadCard(
        onTap: available
            ? () {
                store.update((p) => store.content.openChest(p, unit.id));
                _showReward(context);
              }
            : null,
        color: available ? t.goldSoft : t.surface200,
        borderColor: available ? t.goldStrong : t.lineStrong,
        dashed: !claimed,
        padding: const EdgeInsets.symmetric(horizontal: Space.s4, vertical: Space.s3),
        child: TranslationStyle(
          style: MidadType.trSm.style(),
          child: Row(children: [
            MidadIcon(available ? 'chest' : 'lock', size: 34, color: t.goldStrong),
            const SizedBox(width: Space.s3),
            Expanded(
              child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
                UiText(claimed ? 'كَنْزُكَ' : 'كَنْزٌ فِي الطَّرِيقِ', style: MidadType.label.style(color: t.ink)),
                UiText(
                  available ? (claimed ? 'تَمَّ فَتْحُهُ' : 'اِفْتَحْ هَدِيَّتَكَ') : 'بَعْدَ إِكْمَالِ الْحِوَارِ',
                  style: MidadType.caption.style(color: t.inkMuted),
                ),
              ]),
            ),
            const MidadIcon('star', size: 20),
          ]),
        ),
      ),
    );
  }

  void _showReward(BuildContext context) {
    final t = context.tokens, index = unit.id - 1;
    showMidadDialog(context, title: 'وَجَدْتَ كَنْزًا!', builder: (close) => [
          const Center(child: MascotView(size: 96, emote: 'cheer')),
          const SizedBox(height: Space.s3),
          Bilingual(
            l('هَدِيَّةٌ صَغِيرَةٌ لِرِحْلَتِكَ: عَشْرُ تَمَرَاتٍ وَأَدَاةٌ لِرَفِيقِكَ.',
                'Hadiah peti: 10 kurma dan satu aksesori teman belajarmu. Hadiah tersimpan dan hanya diberikan sekali.',
                'Your chest reward: 10 dates and an accessory for your companion. Saved and awarded only once.'),
            force: true,
            align: TextAlign.center,
          ),
          if (index >= 0 && index < _chestItems.length)
            Container(
              margin: const EdgeInsets.symmetric(vertical: Space.s5),
              padding: const EdgeInsets.all(Space.s4),
              decoration: BoxDecoration(color: t.goldSoft, borderRadius: BorderRadius.circular(Radii.md)),
              child: Row(mainAxisAlignment: MainAxisAlignment.center, children: [
                const MidadIcon('chest'),
                const SizedBox(width: Space.s3),
                UiText(_chestItems[index], style: MidadType.label.style(color: t.onGold)),
              ]),
            ),
          MidadButton(
            expand: true,
            onPressed: () {
              close();
              context.go('/wardrobe');
            },
            child: const UiText('جَرِّبْهُ', align: TextAlign.center),
          ),
          const SizedBox(height: Space.s3),
          MidadButton(expand: true, variant: ButtonVariant.secondary, onPressed: close, child: const UiText('مُتَابَعَة', align: TextAlign.center)),
        ]);
  }
}
