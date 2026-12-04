import 'package:go_router/go_router.dart';
import 'package:material_ui/material_ui.dart';

import '../data/profile_store.dart';
import '../domain/content.dart';
import '../domain/localized.dart';
import '../domain/progress.dart';
import '../domain/vocabulary.dart';
import '../theme/theme.dart';
import '../ui/bilingual.dart';
import '../ui/button.dart';
import '../ui/lesson_audio.dart';
import '../ui/midad_icon.dart';
import '../ui/page.dart';
import '../ui/progress_bar.dart';
import '../ui/surface.dart';
import '../ui/ui_text.dart';
import '../ui/tour.dart';

final _filters = {
  MasteryFilter.all: l('الْكُلُّ', 'Semua', 'All'),
  MasteryFilter.fresh: l('جَدِيدَةٌ', 'Baru', 'New'),
  MasteryFilter.learning: l('أَتَعَلَّمُهَا', 'Dipelajari', 'Learning'),
  MasteryFilter.mastered: l('أَتْقَنْتُهَا', 'Dikuasai', 'Mastered'),
};

/// Halaman Kosakataku, setara app/src/screens/Vocabulary.tsx: penguasaan per kata, pencarian, saringan, dan rekaman.
class VocabularyScreen extends StatefulWidget {
  const VocabularyScreen({super.key, required this.unit});

  final Unit unit;

  @override
  State<VocabularyScreen> createState() => _VocabularyScreenState();
}

class _VocabularyScreenState extends State<VocabularyScreen> {
  final _query = TextEditingController();
  final _audio = LessonAudio();
  MasteryFilter _status = MasteryFilter.all;

  /// Pencarian yang diterapkan (setelah tombol cari), seperti formulir di web.
  String _appliedQuery = '';
  MasteryFilter _appliedStatus = MasteryFilter.all;
  String? _playing;

  @override
  void initState() {
    super.initState();
    _audio.addListener(() {
      if (!_audio.playing && _playing != null) setState(() => _playing = null);
    });
  }

  @override
  void dispose() {
    _query.dispose();
    _audio.dispose();
    super.dispose();
  }

  void _apply() => setState(() {
        _appliedQuery = _query.text.trim();
        _appliedStatus = _status;
      });

  void _clear() => setState(() {
        _query.clear();
        _status = _appliedStatus = MasteryFilter.all;
        _appliedQuery = '';
      });

  @override
  Widget build(BuildContext context) {
    final store = ProfileScope.of(context), p = store.profile, content = store.content, t = context.tokens, unit = widget.unit;
    final matches = filterVocabulary(unit, p.mastery, _appliedQuery, _appliedStatus), pct = content.masteryPct(p, unit);
    final mastered = unit.words.where((w) => (p.mastery[w.idKey] ?? 0) >= 3).length;
    final anyAudio = matches.any((w) => LessonAudio.canPlay(content.recording(w.audioKey)));

    return MidadPage(children: [
      const TourRequest('vocabulary'),
      BackLink(title: unit.title, onTap: () => context.go('/unit/${unit.id}')),
      UiLine(['الْوَحْدَةُ', Digits(unit.id), '·', unit.title], style: MidadType.caption.style(color: t.brandInk, weight: 700)),
      Bilingual(l('مُفْرَدَاتِي', 'Kosakataku', 'My vocabulary'), style: MidadType.titleLg.style(color: t.ink)),
      const SizedBox(height: Space.s4),
      TourTarget('vocab-overview', child: Container(
        padding: const EdgeInsets.all(Space.s5),
        decoration: BoxDecoration(color: t.brandSoft, borderRadius: BorderRadius.circular(Radii.lg)),
        child: Column(crossAxisAlignment: CrossAxisAlignment.stretch, children: [
          UiLine([Digits('$mastered/${unit.words.length}'), 'كَلِمَةً مَحْفُوظَةً'], style: MidadType.bodyLg.style(color: t.brandInk, weight: 700)),
          const SizedBox(height: Space.s3),
          ProgressBar(value: pct, label: 'إِتْقَانُ مُفْرَدَاتِ الْوَحْدَةِ'),
          const SizedBox(height: Space.s4),
          Bilingual(
            l('ثَلَاثُ إِجَابَاتٍ صَحِيحَةٍ لِكُلِّ كَلِمَةٍ. كُلُّ نُقْطَةٍ خُطْوَةٌ.', 'Setiap kata perlu tiga jawaban benar pada soal berbeda. Setiap titik menunjukkan satu langkah.',
                'Each word needs three correct answers on different questions. Each dot is one step.'),
            style: MidadType.body.style(color: t.ink, size: 15),
            translationStyle: MidadType.trSm.style(),
          ),
        ]),
      )),
      const SizedBox(height: Space.s5),
      TourTarget('vocab-search', child: MidadCard(
        padding: const EdgeInsets.all(Space.s5),
        child: Column(crossAxisAlignment: CrossAxisAlignment.stretch, children: [
          Bilingual(l('ابْحَثْ عَنْ كَلِمَةٍ', 'Cari kosakata', 'Search vocabulary'), style: MidadType.label.style(color: t.ink)),
          const SizedBox(height: Space.s2),
          TextField(
            controller: _query,
            textInputAction: TextInputAction.search,
            autocorrect: false,
            enableSuggestions: false,
            onSubmitted: (_) => _apply(),
            style: MidadType.body.style(color: t.ink),
            decoration: InputDecoration(
              filled: true,
              fillColor: t.surface000,
              contentPadding: const EdgeInsets.symmetric(horizontal: Space.s3, vertical: Space.s3),
              enabledBorder: OutlineInputBorder(borderRadius: BorderRadius.circular(Radii.md), borderSide: BorderSide(color: t.inkMuted, width: 2)),
              focusedBorder: OutlineInputBorder(borderRadius: BorderRadius.circular(Radii.md), borderSide: BorderSide(color: t.focus, width: 3)),
            ),
          ),
          const SizedBox(height: Space.s2),
          Bilingual(
            l('بِالْعَرَبِيَّةِ، أَوِ الْإِنْدُونِيسِيَّةِ، أَوِ الْإِنْجِلِيزِيَّةِ.', 'Cari dalam bahasa Arab, Indonesia, atau Inggris. Harakat boleh diabaikan.',
                'Search Arabic, Indonesian or English. Arabic vowel marks are optional.'),
            style: MidadType.caption.style(color: t.inkMuted),
            translationStyle: MidadType.trSm.style(),
          ),
          const SizedBox(height: Space.s5),
          UiText('مُسْتَوَى الْإِتْقَانِ', style: MidadType.body.style(color: t.ink)),
          const SizedBox(height: Space.s2),
          TourTarget('vocab-filters', child: GridView.count(
            crossAxisCount: 2,
            shrinkWrap: true,
            physics: const NeverScrollableScrollPhysics(),
            mainAxisSpacing: Space.s2,
            crossAxisSpacing: Space.s2,
            childAspectRatio: 2.6,
            children: [
              for (final MapEntry(key: filter, value: label) in _filters.entries)
                _FilterOption(label: label, selected: _status == filter, onTap: () => setState(() => _status = filter)),
            ],
          )),
          const SizedBox(height: Space.s5),
          Row(children: [
            Expanded(child: MidadButton(expand: true, onPressed: _apply, child: const UiText('اِبْحَثْ', align: TextAlign.center))),
            const SizedBox(width: Space.s3),
            TextButton(onPressed: _clear, child: UiText('مَسْحُ الْبَحْثِ', style: MidadType.body.style(color: t.brandInk, weight: 700))),
          ]),
        ]),
      )),
      Padding(
        padding: const EdgeInsets.only(top: Space.s5, bottom: Space.s3),
        child: Semantics(
          liveRegion: true,
          child: UiLine([Digits(matches.length), 'مِنْ', Digits(unit.words.length), 'كَلِمَةً'], style: MidadType.body.style(color: t.inkMuted)),
        ),
      ),
      if (!anyAudio && matches.isNotEmpty)
        Padding(
          padding: const EdgeInsets.only(bottom: Space.s4),
          child: Row(crossAxisAlignment: CrossAxisAlignment.start, children: [
            MidadIcon('book', size: 18, color: t.inkMuted),
            const SizedBox(width: Space.s2),
            Expanded(
              child: Bilingual(
                l('يَظْهَرُ زِرُّ الْاِسْتِمَاعِ عِنْدَ تَوَفُّرِ صَوْتٍ عَرَبِيٍّ عَلَى جِهَازِكَ.', 'Tombol dengar muncul ketika suara Arab tersedia pada perangkat ini.',
                    'Listening controls appear when an Arabic voice is available on this device.'),
                style: MidadType.caption.style(color: t.inkMuted, size: 13),
                translationStyle: MidadType.trSm.style(),
              ),
            ),
          ]),
        ),
      if (matches.isEmpty)
        _EmptyResult(onClear: _clear)
      else
        for (final word in matches) ...[
          TourTarget(word == matches.first ? 'vocab-entry' : 'word-${word.idKey}', child: _VocabularyEntry(
            unit: unit,
            word: word,
            playing: _playing == word.idKey,
            onPlay: LessonAudio.canPlay(content.recording(word.audioKey))
                ? () {
                    setState(() => _playing = word.idKey);
                    _audio.play(content.recording(word.audioKey), word.text.ar);
                  }
                : null,
          )),
          const SizedBox(height: Space.s3),
        ],
    ]);
  }
}

class _FilterOption extends StatelessWidget {
  const _FilterOption({required this.label, required this.selected, required this.onTap});
  final Localized label;
  final bool selected;
  final VoidCallback onTap;

  @override
  Widget build(BuildContext context) {
    final t = context.tokens;
    return Semantics(
      inMutuallyExclusiveGroup: true,
      checked: selected,
      child: Material(
        color: selected ? t.brandSoft : Colors.transparent,
        shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(Radii.md), side: BorderSide(color: selected ? t.brand : t.line, width: 2)),
        child: InkWell(
          borderRadius: BorderRadius.circular(Radii.md),
          onTap: onTap,
          child: Padding(
            padding: const EdgeInsets.symmetric(horizontal: Space.s2),
            child: Row(children: [
              Icon(selected ? Icons.radio_button_checked : Icons.radio_button_unchecked, size: 20, color: selected ? t.brand : t.inkMuted),
              const SizedBox(width: Space.s2),
              Expanded(
                child: Bilingual(label, style: MidadType.body.style(color: selected ? t.brandInk : t.ink, size: 15), translationStyle: MidadType.trSm.style(size: 12)),
              ),
            ]),
          ),
        ),
      ),
    );
  }
}

class _VocabularyEntry extends StatelessWidget {
  const _VocabularyEntry({required this.unit, required this.word, required this.playing, required this.onPlay});
  final Unit unit;
  final Vocabulary word;
  final bool playing;
  final VoidCallback? onPlay;

  @override
  Widget build(BuildContext context) {
    final store = ProfileScope.of(context), p = store.profile, t = context.tokens;
    final count = (p.mastery[word.idKey] ?? 0).clamp(0, 3);
    final session = vocabularySessionId(unit, word.idKey)!;
    final unlocked = store.content.isActivityUnlocked(p, unit, session);
    return MidadCard(
      borderColor: count == 3 ? t.brand : t.line,
      padding: const EdgeInsets.all(Space.s4),
      child: Column(crossAxisAlignment: CrossAxisAlignment.stretch, children: [
        Row(crossAxisAlignment: CrossAxisAlignment.start, children: [
          Expanded(
            child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
              Text(word.text.ar, style: MidadType.arLg.style(color: t.ink, size: 28).copyWith(height: 1.7)),
              Bilingual(Localized('', word.text.id, word.text.en)),
            ]),
          ),
          if (onPlay != null)
            Semantics(
              label: 'اِسْتَمِعْ إِلَى ${word.text.ar}',
              button: true,
              excludeSemantics: true,
              child: IconButton(
                onPressed: onPlay,
                style: IconButton.styleFrom(backgroundColor: playing ? t.brandSoft : null),
                icon: MidadIcon('sound', color: t.brandInk),
              ),
            ),
        ]),
        const SizedBox(height: Space.s3),
        Wrap(crossAxisAlignment: WrapCrossAlignment.center, spacing: Space.s3, runSpacing: Space.s2, children: [
          Semantics(
            label: '$count إِجَابَاتٍ صَحِيحَةٍ مِنْ ٣',
            excludeSemantics: true,
            child: Row(mainAxisSize: MainAxisSize.min, children: [
              for (var n = 1; n <= 3; n++)
                Container(
                  width: 9,
                  height: 9,
                  margin: const EdgeInsets.symmetric(horizontal: 2),
                  decoration: BoxDecoration(shape: BoxShape.circle, color: n <= count ? t.brand : null, border: Border.all(color: n <= count ? t.brand : t.inkMuted, width: 1.5)),
                ),
              const SizedBox(width: Space.s1),
              NumberText('$count/3', color: t.inkMuted, style: MidadType.trSm),
            ]),
          ),
          UiText(count == 3 ? 'أَتْقَنْتَهَا' : count > 0 ? 'تَتَعَلَّمُهَا' : 'جَدِيدَةٌ', style: MidadType.caption.style(color: t.inkMuted)),
          if (unlocked)
            TextButton(
              onPressed: () => context.go('/unit/${unit.id}/lesson/$session'),
              child: UiText('إِلَى جَلْسَتِهَا', style: MidadType.caption.style(color: t.brandInk, weight: 700)),
            )
          else
            Row(mainAxisSize: MainAxisSize.min, children: [
              MidadIcon('lock', size: 14, color: t.inkMuted),
              const SizedBox(width: Space.s1),
              UiText('تَفْتَحُ مَعَ تَقَدُّمِكَ', style: MidadType.caption.style(color: t.inkMuted, size: 12)),
            ]),
        ]),
      ]),
    );
  }
}

class _EmptyResult extends StatelessWidget {
  const _EmptyResult({required this.onClear});
  final VoidCallback onClear;

  @override
  Widget build(BuildContext context) {
    final t = context.tokens;
    return MidadCard(
      dashed: true,
      color: Colors.transparent,
      borderColor: t.lineStrong,
      padding: const EdgeInsets.symmetric(horizontal: Space.s4, vertical: Space.s8),
      child: Column(children: [
        MidadIcon('book', color: t.brand),
        const SizedBox(height: Space.s3),
        UiText('لَا تَوْجَدُ نَتَائِجُ', align: TextAlign.center, style: MidadType.titleMd.style(color: t.ink)),
        const SizedBox(height: Space.s3),
        Bilingual(l('جَرِّبْ كَلِمَةً أُخْرَى أَوْ غَيِّرِ الْفِلْتَرَ.', 'Coba kata lain atau ubah filter penguasaan.', 'Try another word or change the mastery filter.'),
            align: TextAlign.center, style: MidadType.body.style(color: t.inkMuted)),
        TextButton(onPressed: onClear, child: UiText('عَرْضُ كُلِّ الْكَلِمَاتِ', style: MidadType.body.style(color: t.brandInk, weight: 700))),
      ]),
    );
  }
}
