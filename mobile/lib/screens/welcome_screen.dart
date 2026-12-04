import 'package:flutter_svg/flutter_svg.dart';
import 'package:go_router/go_router.dart';
import 'package:material_ui/material_ui.dart';

import '../data/profile_store.dart';
import '../domain/content.dart';
import '../domain/localized.dart';
import '../theme/theme.dart';
import '../ui/bilingual.dart';
import '../ui/button.dart';
import '../ui/logo.dart';
import '../ui/mascot_view.dart';
import '../ui/midad_icon.dart';
import '../ui/question_view.dart';
import '../ui/ui_text.dart';

/// Sambutan untuk pengguna baru, setara app/src/screens/Welcome.tsx: tiga slide pengenalan (Intro.tsx), lalu bahasa terjemahan,
/// warna Hudhud, dan cara mulai (dari nol atau tes penempatan). Selesai: profil ditandai `onboarded` dan Perjalanan terbuka.
class WelcomeScreen extends StatefulWidget {
  const WelcomeScreen({super.key});

  @override
  State<WelcomeScreen> createState() => _WelcomeScreenState();
}

class _WelcomeScreenState extends State<WelcomeScreen> {
  bool _intro = true, _placement = false;
  int _step = 0;

  void _start() {
    final store = ProfileScope.of(context);
    store.update((p) => p.copyWith(onboarded: true));
    context.go('/');
  }

  @override
  Widget build(BuildContext context) {
    if (_intro) return _Intro(onDone: () => setState(() => _intro = false));
    final t = context.tokens;
    return PopScope(
      canPop: _step == 0 && !_placement,
      onPopInvokedWithResult: (didPop, _) {
        if (didPop) return;
        setState(() => _placement ? _placement = false : _step--);
      },
      child: Scaffold(
        body: SafeArea(
          child: Center(
            child: ConstrainedBox(
              constraints: const BoxConstraints(maxWidth: Sizes.screenMax),
              child: Column(crossAxisAlignment: CrossAxisAlignment.stretch, children: [
                Padding(
                  padding: const EdgeInsets.fromLTRB(Space.s5, Space.s3, Space.s5, 0),
                  child: Row(children: [
                    Semantics(label: 'مِدَاد', child: const HudhudMark(width: 64, height: 48)),
                    const Spacer(),
                    if (!_placement)
                      Semantics(
                        label: 'الْخُطْوَةُ ${_step + 1} مِنْ ٣',
                        excludeSemantics: true,
                        child: Row(children: [
                          for (var n = 0; n < 3; n++)
                            Container(
                              width: 24,
                              height: 6,
                              margin: const EdgeInsets.symmetric(horizontal: 2),
                              decoration: BoxDecoration(color: n <= _step ? t.brand : t.surface200, borderRadius: BorderRadius.circular(Radii.pill)),
                            ),
                        ]),
                      ),
                  ]),
                ),
                Expanded(
                  child: _placement
                      ? _Placement(onBack: () => setState(() => _placement = false), onStart: _start)
                      : switch (_step) {
                          0 => _LanguageStep(onNext: () => setState(() => _step = 1)),
                          1 => _ColorStep(onNext: () => setState(() => _step = 2), onBack: () => setState(() => _step = 0)),
                          _ => _StartStep(onStart: _start, onPlacement: () => setState(() => _placement = true), onBack: () => setState(() => _step = 1)),
                        },
                ),
              ]),
            ),
          ),
        ),
      ),
    );
  }
}

// ---------- slide pengenalan ----------

class _Slide {
  const _Slide(this.tone, this.art, this.textFirst, this.title, this.subtitle);
  final String tone;
  final String art;
  final bool textFirst;
  final List<Localized> title;
  final Localized subtitle;
}

const _slides = [
  _Slide('teal', '02-slide1-ilustrasi-hudhud-alas-isometrik', false, [Localized('مِدَاد', 'Midad', 'Midad')],
      Localized('أَبْحِرْ مَعَ الْهُدْهُدِ', 'Berlayarlah bersama Hudhud', 'Sail with the Hoopoe')),
  _Slide('cream', '04-slide2-ilustrasi-metode-isometrik', true, [Localized('اُنْظُرْ وَاسْتَمِعْ وَأَعِدْ', 'Lihat, dengar, dan ulangi', 'Look, listen, and repeat')],
      Localized('اسْتَمِعْ إِلَى الْجُمْلَةِ، ثُمَّ أَعِدْهَا بِصَوْتِكَ.', 'Dengarkan kalimatnya, lalu ulangi dengan suaramu.', 'Listen to the sentence, then repeat it in your own voice.')),
  _Slide(
    'gold',
    '09-slide3-ilustrasi-perjalanan-isometrik',
    false,
    [Localized('كُلُّ وَحْدَةٍ', 'Setiap wahdah', 'Every unit'), Localized('مِينَاءٌ جَدِيدٌ', 'adalah pelabuhan baru', 'is a new port')],
    Localized('تَجْمَعُ نِقَاطَ الْخِبْرَةِ وَالتَّمْرَ، وَيُفْتَحُ الْمِينَاءُ التَّالِي بَعْدَ كُلِّ وَحْدَةٍ.', 'Kumpulkan XP dan kurma. Pelabuhan berikutnya terbuka setelah setiap wahdah.',
        'Collect XP and dates. The next port opens after every unit.'),
  ),
];

/// Tombol dan indikator per warna slide (nomor berkas di design-system/assets/onboarding/README.md).
const _controls = {
  'teal': ('13-tombol-squircle-krem-panah-teal', '15-tombol-squircle-krem-centang-teal-kontur', ['17-indikator-halaman-1-krem', '18-indikator-halaman-2-krem', '19-indikator-halaman-3-krem']),
  'cream': ('14-tombol-squircle-teal-panah-krem', '16-tombol-squircle-teal-centang-krem', ['20-indikator-halaman-1-teal', '21-indikator-halaman-2-teal', '22-indikator-halaman-3-teal']),
  'gold': ('13-tombol-squircle-krem-panah-teal', '15-tombol-squircle-krem-centang-teal-kontur', ['23-indikator-halaman-1-teal-tua', '24-indikator-halaman-2-teal-tua', '25-indikator-halaman-3-teal-tua']),
};

/// Tiga slide pengenalan, setara Intro.tsx. Warna slide mengikuti ilustrasi dan tidak berubah di tema gelap.
/// Kanan ke kiri: geser ke kanan untuk slide berikutnya.
class _Intro extends StatefulWidget {
  const _Intro({required this.onDone});
  final VoidCallback onDone;

  @override
  State<_Intro> createState() => _IntroState();
}

class _IntroState extends State<_Intro> {
  int _index = 0;

  void _next() => _index == _slides.length - 1 ? widget.onDone() : setState(() => _index++);
  void _prev() => setState(() => _index = (_index - 1).clamp(0, _slides.length - 1));

  @override
  Widget build(BuildContext context) {
    const light = MidadTokens.light;
    final slide = _slides[_index], last = _index == _slides.length - 1, controls = _controls[slide.tone]!;
    final language = ProfileScope.of(context).profile.language;
    final (bg, title, text, control) = switch (slide.tone) {
      'teal' => (light.brand, light.surface000, light.surface000, light.surface000),
      'cream' => (light.surface000, light.brand, light.ink, light.brand),
      _ => (light.gold, light.brandInk, light.brandInk, light.brandInk),
    };
    String tr(Localized l) => l.tr(language);
    final align = slide.tone == 'teal' ? TextAlign.center : TextAlign.start;
    final cross = slide.tone == 'teal' ? CrossAxisAlignment.center : CrossAxisAlignment.start;
    final art = Expanded(child: Center(child: SvgPicture.asset('assets/content/onboarding/${slide.art}.svg', fit: BoxFit.contain)));
    final copy = Column(crossAxisAlignment: cross, children: [
      Semantics(
        header: true,
        child: Column(crossAxisAlignment: cross, children: [
          for (final line in slide.title) Text(line.ar, textAlign: align, style: MidadType.display.style(color: title, size: 40).copyWith(height: 1.45)),
          Text(slide.title.map(tr).join(' '), textAlign: align, textDirection: TextDirection.ltr, style: MidadType.trMd.style(color: title.withValues(alpha: .82), size: 16)),
        ]),
      ),
      const SizedBox(height: Space.s2),
      Text(slide.subtitle.ar, textAlign: align, style: MidadType.bodyLg.style(color: text)),
      Text(tr(slide.subtitle), textAlign: align, textDirection: TextDirection.ltr, style: MidadType.trMd.style(color: text.withValues(alpha: .82))),
    ]);
    return AnimatedContainer(
      duration: MediaQuery.of(context).disableAnimations ? Duration.zero : const Duration(milliseconds: 350),
      color: bg,
      child: Scaffold(
        backgroundColor: Colors.transparent,
        body: SafeArea(
          child: GestureDetector(
            onHorizontalDragEnd: (d) {
              final v = d.primaryVelocity ?? 0;
              if (v > 200) _next();
              if (v < -200) _prev();
            },
            child: Padding(
              padding: const EdgeInsets.fromLTRB(Space.s6, Space.s4, Space.s6, Space.s4),
              child: Column(crossAxisAlignment: CrossAxisAlignment.stretch, children: [
                Expanded(
                  child: AnimatedSwitcher(
                    duration: MediaQuery.of(context).disableAnimations ? Duration.zero : const Duration(milliseconds: 350),
                    child: Column(
                      key: ValueKey(_index),
                      crossAxisAlignment: CrossAxisAlignment.stretch,
                      children: slide.textFirst ? [const SizedBox(height: Space.s6), copy, const SizedBox(height: Space.s5), art] : [art, const SizedBox(height: Space.s5), copy],
                    ),
                  ),
                ),
                const SizedBox(height: Space.s3),
                Row(children: [
                  Expanded(
                    child: Align(
                      alignment: AlignmentDirectional.centerStart,
                      child: TextButton(
                        onPressed: widget.onDone,
                        child: Column(mainAxisSize: MainAxisSize.min, crossAxisAlignment: CrossAxisAlignment.start, children: [
                          Text('تَخَطَّ', style: MidadType.bodyLg.style(color: control, size: 20)),
                          Text(language == Language.id ? 'Lewati' : 'Skip', textDirection: TextDirection.ltr, style: MidadType.trSm.style(color: control)),
                        ]),
                      ),
                    ),
                  ),
                  Semantics(
                    button: true,
                    label: last ? 'اِبْدَأْ · ${language == Language.id ? 'Mulai' : 'Start'}' : 'مُتَابَعَة · ${language == Language.id ? 'Lanjut' : 'Next'}',
                    excludeSemantics: true,
                    child: GestureDetector(
                      onTap: _next,
                      child: SvgPicture.asset('assets/content/onboarding/${last ? controls.$2 : controls.$1}.svg', width: 80, height: 80),
                    ),
                  ),
                  Expanded(
                    child: Align(
                      alignment: AlignmentDirectional.centerEnd,
                      child: Semantics(
                        label: '${_index + 1} / ${_slides.length}',
                        excludeSemantics: true,
                        child: SvgPicture.asset('assets/content/onboarding/${controls.$3[_index]}.svg', width: 40),
                      ),
                    ),
                  ),
                ]),
              ]),
            ),
          ),
        ),
      ),
    );
  }
}

// ---------- langkah onboarding ----------

class _StepLayout extends StatelessWidget {
  const _StepLayout({required this.children, this.onBack, this.note});
  final List<Widget> children;
  final VoidCallback? onBack;
  final String? note;

  @override
  Widget build(BuildContext context) {
    final t = context.tokens;
    return ListView(padding: const EdgeInsets.fromLTRB(Space.s5, Space.s4, Space.s5, Space.s6), children: [
      ...children,
      if (onBack != null)
        Center(
          child: Semantics(
            label: 'رُجُوعٌ',
            button: true,
            excludeSemantics: true,
            child: IconButton(onPressed: onBack, icon: MidadIcon('return', color: t.brandInk)),
          ),
        ),
      if (note != null) ...[
        const SizedBox(height: Space.s2),
        Text(note!, textAlign: TextAlign.center, textDirection: TextDirection.ltr, style: MidadType.trSm.style(color: t.inkMuted)),
      ],
    ]);
  }
}

class _LanguageStep extends StatelessWidget {
  const _LanguageStep({required this.onNext});
  final VoidCallback onNext;

  @override
  Widget build(BuildContext context) {
    final store = ProfileScope.of(context), p = store.profile, t = context.tokens;
    return _StepLayout(
      note: p.language == Language.id ? 'Antarmuka tetap berbahasa Arab.' : 'The interface stays in Arabic.',
      children: [
        const Center(child: VehicleView(width: 240)),
        const SizedBox(height: Space.s3),
        UiText('تَعَلَّمِ الْعَرَبِيَّةَ', align: TextAlign.center, style: MidadType.titleLg.style(color: t.ink)),
        Bilingual(l('أَبْحِرْ مَعَ الْهُدْهُدِ', 'Berlayarlah bersama Hudhud', 'Sail with the Hoopoe'), align: TextAlign.center, style: MidadType.bodyLg.style(color: t.brandInk)),
        const SizedBox(height: Space.s6),
        Bilingual(l('لُغَةُ التَّرْجَمَةِ', 'Bahasa terjemahan', 'Translation language'), force: true, style: MidadType.label.style(color: t.ink)),
        const SizedBox(height: Space.s3),
        for (final (lang, name) in const [(Language.id, 'Bahasa Indonesia'), (Language.en, 'English')]) ...[
          _LanguageCard(language: lang, name: name, selected: p.language == lang, onTap: () => store.update((p) => p.copyWith(language: lang))),
          const SizedBox(height: Space.s3),
        ],
        const SizedBox(height: Space.s3),
        MidadButton(expand: true, onPressed: onNext, child: const UiText('مُتَابَعَة', force: true, align: TextAlign.center)),
      ],
    );
  }
}

class _LanguageCard extends StatelessWidget {
  const _LanguageCard({required this.language, required this.name, required this.selected, required this.onTap});
  final Language language;
  final String name;
  final bool selected;
  final VoidCallback onTap;

  @override
  Widget build(BuildContext context) {
    final t = context.tokens;
    return Semantics(
      inMutuallyExclusiveGroup: true,
      checked: selected,
      child: Material(
        color: selected ? t.brandSoft : t.surface100,
        shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(Radii.lg), side: BorderSide(color: selected ? t.brand : t.line, width: 2)),
        child: InkWell(
          borderRadius: BorderRadius.circular(Radii.lg),
          onTap: onTap,
          child: Padding(
            padding: const EdgeInsets.all(Space.s4),
            child: Row(children: [
              Container(
                width: 44,
                height: 44,
                alignment: Alignment.center,
                decoration: BoxDecoration(color: selected ? t.brand : t.surface200, borderRadius: BorderRadius.circular(Radii.md)),
                child: Text(language.name.toUpperCase(), style: MidadType.number.style(color: selected ? t.onBrand : t.inkMuted)),
              ),
              const SizedBox(width: Space.s3),
              Expanded(child: Text(name, textDirection: TextDirection.ltr, textAlign: TextAlign.start, style: MidadType.label.style(color: t.ink).copyWith(fontFamily: Fonts.latin))),
              Opacity(opacity: selected ? 1 : 0, child: MidadIcon('check', size: 20, color: t.brand)),
            ]),
          ),
        ),
      ),
    );
  }
}

class _ColorStep extends StatelessWidget {
  const _ColorStep({required this.onNext, required this.onBack});
  final VoidCallback onNext;
  final VoidCallback onBack;

  static const _colors = [
    ('orange', 'بُرْتُقَالِيٌّ'), ('teal', 'فَيْرُوزِيٌّ'), ('pink', 'وَرْدِيٌّ'), //
    ('sky', 'سَمَاوِيٌّ'), ('lavender', 'بَنَفْسَجِيٌّ'), ('mint', 'نَعْنَاعِيٌّ'),
  ];

  @override
  Widget build(BuildContext context) {
    final store = ProfileScope.of(context), p = store.profile, t = context.tokens, art = store.content.mascot;
    return _StepLayout(onBack: onBack, children: [
      Bilingual(l('اِخْتَرْ لَوْنَ الْهُدْهُدِ', 'Pilih warna hudhud', 'Choose your hoopoe’s color'), force: true, align: TextAlign.center, style: MidadType.titleLg.style(color: t.ink)),
      const SizedBox(height: Space.s4),
      const Center(child: MascotView(size: 200)),
      const SizedBox(height: Space.s4),
      Wrap(alignment: WrapAlignment.center, spacing: Space.s3, runSpacing: Space.s3, children: [
        for (final (key, name) in _colors)
          Semantics(
            label: name,
            inMutuallyExclusiveGroup: true,
            checked: p.mascot['color'] == key,
            excludeSemantics: true,
            child: GestureDetector(
              onTap: () => store.update((p) => p.copyWith(mascot: art.validate({...p.mascot, 'color': key}).toJson())),
              child: Container(
                width: 48,
                height: 48,
                alignment: Alignment.center,
                decoration: BoxDecoration(
                  shape: BoxShape.circle,
                  color: Color(int.parse('FF${art.bodyColor('hudhud', key).substring(1)}', radix: 16)),
                  border: Border.all(color: p.mascot['color'] == key ? t.ink : t.surface100, width: 3),
                ),
                child: p.mascot['color'] == key ? const MidadIcon('check', size: 20, color: Colors.white) : null,
              ),
            ),
          ),
      ]),
      const SizedBox(height: Space.s6),
      MidadButton(expand: true, onPressed: onNext, child: const UiText('مُتَابَعَة', force: true, align: TextAlign.center)),
    ]);
  }
}

class _StartStep extends StatelessWidget {
  const _StartStep({required this.onStart, required this.onPlacement, required this.onBack});
  final VoidCallback onStart;
  final VoidCallback onPlacement;
  final VoidCallback onBack;

  @override
  Widget build(BuildContext context) {
    final p = ProfileScope.of(context).profile, t = context.tokens;
    return _StepLayout(
      onBack: onBack,
      note: p.language == Language.id ? 'Progres tersimpan di perangkat ini, tanpa perlu akun.' : 'Your progress stays on this device, without an account.',
      children: [
        const Center(child: VehicleView(width: 200)),
        const SizedBox(height: Space.s4),
        Bilingual(l('اِخْتَرْ نُقْطَةَ الْبِدَايَةِ', 'Pilih cara mulai', 'Choose how to start'), force: true, align: TextAlign.center, style: MidadType.titleLg.style(color: t.ink)),
        const SizedBox(height: Space.s5),
        Container(
          padding: const EdgeInsets.all(Space.s4),
          decoration: BoxDecoration(color: t.surface100, border: Border.all(color: t.line, width: 2), borderRadius: BorderRadius.circular(Radii.lg)),
          child: Row(children: [
            Container(
              padding: const EdgeInsets.symmetric(horizontal: Space.s2, vertical: Space.s1),
              decoration: BoxDecoration(color: t.brandSoft, borderRadius: BorderRadius.circular(Radii.sm)),
              child: Text('A1', textDirection: TextDirection.ltr, style: MidadType.number.style(color: t.brandInk)),
            ),
            const SizedBox(width: Space.s3),
            Expanded(
              child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
                UiText('اِبْدَأْ مِنَ الصِّفْرِ', force: true, style: MidadType.label.style(color: t.ink)),
                Bilingual(l('السَّلَامُ، ثُمَّ التَّعَارُفُ، ثُمَّ الْأَرْقَامُ.', 'Salam, perkenalan, dan angka.', 'Greetings, introductions, and numbers.'),
                    force: true, style: MidadType.caption.style(color: t.inkMuted)),
              ]),
            ),
            const MidadIcon('compass', size: 32),
          ]),
        ),
        const SizedBox(height: Space.s4),
        MidadButton(expand: true, onPressed: onStart, child: const UiText('اِبْدَأْ', force: true, align: TextAlign.center)),
        const SizedBox(height: Space.s3),
        MidadButton(
          expand: true,
          variant: ButtonVariant.secondary,
          onPressed: onPlacement,
          child: Bilingual(l('اخْتِبَارُ تَحْدِيدِ الْمُسْتَوَى', 'Ikut tes penempatan level (tahdid mustawa)', 'Take the placement test'), force: true, align: TextAlign.center),
        ),
      ],
    );
  }
}

// ---------- tes penempatan ----------

/// Tes tahdid mustawa, setara Placement.tsx: lima soal A1; lulus 70% lanjut ke lima soal A2. Tanpa umpan balik per soal.
class _Placement extends StatefulWidget {
  const _Placement({required this.onBack, required this.onStart});
  final VoidCallback onBack;
  final VoidCallback onStart;

  @override
  State<_Placement> createState() => _PlacementState();
}

class _PlacementState extends State<_Placement> {
  int _level = 1, _cursor = 0, _correct = 0;
  final _scores = <int>[];
  bool _done = false;

  void _submit(bool correct, List<Question> questions) => setState(() {
        final score = _correct + (correct ? 1 : 0);
        if (_cursor + 1 < questions.length) {
          _cursor++;
          _correct = score;
          return;
        }
        _scores.add(score);
        if (_level == 1 && Content.passesPlacement(score, questions.length)) {
          _level = 2;
          _cursor = 0;
          _correct = 0;
          return;
        }
        _done = true;
      });

  @override
  Widget build(BuildContext context) {
    final store = ProfileScope.of(context), content = store.content, language = store.profile.language, t = context.tokens;
    final questions = content.placement(_level, language);
    final back = Center(
      child: Semantics(
        label: 'رُجُوعٌ ${language == Language.id ? 'Kembali ke pilihan awal' : 'Back to start options'}',
        button: true,
        excludeSemantics: true,
        child: IconButton(onPressed: widget.onBack, icon: MidadIcon('return', color: t.brandInk)),
      ),
    );
    if (_done || questions.isEmpty) {
      final passedA2 = _level == 2 && _scores.length > 1 && Content.passesPlacement(_scores[1], questions.length);
      return ListView(padding: const EdgeInsets.all(Space.s5), children: [
        Bilingual(l('نَتِيجَةُ الاِخْتِبَارِ', 'Hasil tes tahdid', 'Placement result'), force: true, align: TextAlign.center, style: MidadType.titleLg.style(color: t.ink)),
        const SizedBox(height: Space.s4),
        Text(
          [for (final (i, score) in _scores.indexed) 'A${i + 1} · $score/${content.placement(i + 1, language).length}'].join(' · '),
          textAlign: TextAlign.center,
          textDirection: TextDirection.ltr,
          style: MidadType.number.style(color: t.brandInk),
        ),
        const SizedBox(height: Space.s4),
        Bilingual(
          passedA2
              ? l('أَجَزْتَ قِسْمَ A2.', 'Kamu lolos bagian A2. Tes demo ini mencakup A1 dan A2.', 'You passed the A2 section. This demo covers A1 and A2.')
              : _level == 2
                  ? l('نُوصِي أَنْ تَبْدَأَ مِنْ A2.', 'Saran titik mulai: A2.', 'Suggested starting point: A2.')
                  : l('نُوصِي أَنْ تَبْدَأَ مِنْ A1.', 'Saran titik mulai: A1.', 'Suggested starting point: A1.'),
          force: true,
          style: MidadType.body.style(color: t.ink),
        ),
        const SizedBox(height: Space.s3),
        Bilingual(l('يَتَضَمَّنُ الْعَرْضُ ثَلَاثَ وَحَدَاتٍ مِنْ A1.', 'Demo ini menyediakan tiga wahdah A1.', 'This demo includes three A1 units.'),
            force: true, style: MidadType.body.style(color: t.inkMuted)),
        const SizedBox(height: Space.s6),
        MidadButton(expand: true, onPressed: widget.onStart, child: Bilingual(l('اِبْدَأْ دُرُوسَ A1', 'Mulai belajar A1', 'Start A1 lessons'), force: true, align: TextAlign.center)),
        back,
      ]);
    }
    final q = questions[_cursor];
    return Padding(
      padding: const EdgeInsets.fromLTRB(Space.s4, Space.s3, Space.s4, Space.s2),
      child: Column(crossAxisAlignment: CrossAxisAlignment.stretch, children: [
        Bilingual(l('اخْتِبَارُ تَحْدِيدِ الْمُسْتَوَى', 'Tes tahdid mustawa', 'Placement test'), force: true, align: TextAlign.center, style: MidadType.titleMd.style(color: t.ink)),
        Text('A$_level · ${_cursor + 1}/${questions.length}', textAlign: TextAlign.center, textDirection: TextDirection.ltr, style: MidadType.number.style(color: t.inkMuted)),
        const SizedBox(height: Space.s2),
        Expanded(
          child: QuestionView(
            key: ValueKey('${q.id}-$_level'),
            question: q,
            locked: false,
            quiz: true,
            hinted: false,
            onAnswer: (correct, _) => _submit(correct, questions),
            heading: Column(crossAxisAlignment: CrossAxisAlignment.stretch, children: [
              Bilingual(q.prompt, force: true, style: MidadType.titleMd.style(color: t.ink)),
              if (q.kind == QuestionKind.order && q.text != null)
                Text(q.text!.tr(language), textDirection: TextDirection.ltr, style: MidadType.trMd.style(color: t.inkMuted)),
              const SizedBox(height: Space.s2),
            ]),
          ),
        ),
        back,
      ]),
    );
  }
}
