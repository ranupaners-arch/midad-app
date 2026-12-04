import 'package:material_ui/material_ui.dart';

import '../data/profile_store.dart';
import '../domain/content.dart';
import '../domain/localized.dart';
import '../theme/theme.dart';
import 'bilingual.dart';
import 'button.dart';
import 'lesson_audio.dart';
import 'mascot_view.dart';
import 'midad_icon.dart';
import 'surface.dart';
import 'ui_text.dart';

/// Isi satu soal, setara app/src/ui/QuestionBody.tsx: kartu belajar, isyarat, rekaman, pilihan jawaban,
/// susun kata, dan latihan bicara, dengan area tindakan di bawah (tombol periksa atau panel umpan balik).
///
/// Belum dipindah: latihan pelafalan di kartu belajar dan pengenalan suara (langkah 5b), audio bacaan per kalimat (5d).
/// Sampai saat itu soal bicara memakai jalur web ketika mikrofon tidak tersedia: baca lantang, lalu lanjutkan.
class QuestionView extends StatefulWidget {
  const QuestionView({
    super.key,
    required this.question,
    required this.locked,
    required this.quiz,
    required this.hinted,
    required this.onAnswer,
    this.onStudy,
    this.heading,
    this.hint,
    this.feedback,
  });

  final Question question;

  /// Jawaban sudah dikunci (umpan balik tampil).
  final bool locked;
  final bool quiz;

  /// Petunjuk sudah dibuka untuk soal ini.
  final bool hinted;

  /// `(benar, dilewati)`.
  final void Function(bool correct, bool skipped) onAnswer;
  final VoidCallback? onStudy;
  final Widget? heading;
  final Widget? hint;
  final Widget? feedback;

  @override
  State<QuestionView> createState() => _QuestionViewState();
}

class _QuestionViewState extends State<QuestionView> {
  final _audio = LessonAudio();
  String? _selected;
  final _ordered = <int>[];
  bool _revealed = false;

  Question get q => widget.question;

  @override
  void dispose() {
    _audio.dispose();
    super.dispose();
  }

  /// Urutan tile susun kata tetap untuk satu soal (setara `shuffled(…, jumlah kode karakter ID)` di web).
  List<int> get _bankOrder {
    final out = [for (var i = 0; i < (q.words?.length ?? 0); i++) i];
    var s = q.id.codeUnits.fold(0, (a, c) => a + c) + 1;
    for (var i = out.length - 1; i > 0; i--) {
      s = (s * 1664525 + 1013904223) & 0xFFFFFFFF;
      final j = s % (i + 1);
      final tmp = out[i];
      out[i] = out[j];
      out[j] = tmp;
    }
    return out;
  }

  bool _orderCorrect() {
    String normalize(String sentence) => sentence.replaceAll(RegExp('[.،؟!?]'), '');
    final response = _ordered.map((i) => q.words![i]).join(' ');
    if (q.orderAlternatives == null) return response == q.words!.join(' ');
    return [q.words!.join(' '), ...q.orderAlternatives!].any((s) => normalize(s) == normalize(response));
  }

  @override
  Widget build(BuildContext context) {
    final store = ProfileScope.of(context), content = store.content, t = context.tokens;
    final recording = content.recording(q.audioKey ?? q.word?.audioKey);
    final hiddenChoice = widget.hinted ? q.choices.where((c) => c.id != q.answer).firstOrNull?.id : null;
    final selected = _selected == hiddenChoice ? null : _selected;
    final listening = q.kind == QuestionKind.listen;
    final text = q.text;

    final body = <Widget>[
      ?widget.heading,
      if (q.reading != null) _ReadingCard(question: q, showTranslation: !widget.quiz),
      if (q.kind == QuestionKind.study)
        _StudyCard(question: q)
      else if (text != null && q.kind != QuestionKind.order)
        _Cue(
          question: q,
          showTranslation: !widget.quiz && !q.meaningTest && !listening,
          orb: listening && recording != null && !_revealed
              ? _ListenOrb(onTap: widget.locked ? null : () => _audio.play(recording))
              : null,
          revealToggle: listening && recording != null
              ? TextButton(onPressed: () => setState(() => _revealed = !_revealed), child: UiText(_revealed ? 'إِخْفَاءُ النَّصِّ' : 'عَرْضُ النَّصِّ'))
              : null,
        ),
      if (text != null && (q.kind == QuestionKind.study || q.kind == QuestionKind.speak || listening)) _AudioControls(audio: _audio, recording: recording),
      if (q.kind == QuestionKind.choice || listening)
        _Choices(
          question: q,
          selected: selected,
          hidden: hiddenChoice,
          locked: widget.locked,
          onSelect: (id) => setState(() => _selected = id),
        ),
      if (q.kind == QuestionKind.order) ..._orderBoard(context),
      if (q.kind == QuestionKind.speak)
        Padding(
          padding: const EdgeInsets.symmetric(vertical: Space.s4),
          child: Bilingual(
            l('الْمِيكْرُوفُونُ غَيْرُ مُتَاحٍ. اِقْرَأِ الْجُمْلَةَ بِصَوْتٍ مَسْمُوعٍ.', 'Pengenalan suara tidak tersedia. Baca kalimat dengan suara lantang, lalu lanjutkan.',
                'Speech recognition is unavailable. Read the sentence aloud, then continue.'),
            align: TextAlign.center,
            style: MidadType.body.style(color: t.inkMuted),
          ),
        ),
      if (widget.hinted && q.kind != QuestionKind.order)
        _HintBox(
          child: Bilingual(q.kind == QuestionKind.speak
              ? l('اِسْتَمِعْ بِبُطْءٍ وَقَسِّمِ الْجُمْلَةَ إِلَى أَجْزَاءٍ.', 'Dengarkan perlahan dan bagi kalimat menjadi bagian kecil.', 'Listen slowly and break the sentence into smaller parts.')
              : l('حَذَفْنَا خِيَارًا خَاطِئًا. أَنْتَ تَسْتَطِيعُ!', 'Satu pilihan salah sudah dicoret. Kamu bisa!', 'One incorrect option has been crossed out. You can do this!')),
        ),
      ?widget.hint,
    ];

    final Widget? actions = widget.feedback ??
        (widget.locked
            ? null
            : switch (q.kind) {
                QuestionKind.study => MidadButton(expand: true, onPressed: widget.onStudy, child: const UiText('مُتَابَعَة', align: TextAlign.center)),
                QuestionKind.speak => MidadButton(
                    expand: true,
                    variant: ButtonVariant.secondary,
                    onPressed: () {
                      _audio.stop();
                      widget.onAnswer(false, true);
                    },
                    child: const UiText('مُتَابَعَة بِدُونِ مِيكْرُوفُونٍ', align: TextAlign.center),
                  ),
                _ => MidadButton(
                    expand: true,
                    onPressed: (q.kind == QuestionKind.order ? _ordered.length == q.words?.length : selected != null)
                        ? () => widget.onAnswer(q.kind == QuestionKind.order ? _orderCorrect() : selected == q.answer, false)
                        : null,
                    child: const UiText('تَحَقَّقْ', align: TextAlign.center),
                  ),
              });

    return Column(
      crossAxisAlignment: CrossAxisAlignment.stretch,
      children: [
        Expanded(child: ListView(padding: const EdgeInsets.only(bottom: Space.s3), children: body)),
        if (actions != null)
          Container(
            decoration: BoxDecoration(border: Border(top: BorderSide(color: t.line))),
            padding: const EdgeInsets.only(top: Space.s3, bottom: Space.s1),
            child: actions,
          ),
      ],
    );
  }

  List<Widget> _orderBoard(BuildContext context) {
    final p = ProfileScope.of(context).profile, t = context.tokens, words = q.words ?? const [];
    return [
      if (!widget.quiz && p.translation && q.text != null)
        Padding(
          padding: const EdgeInsets.only(bottom: Space.s4),
          child: Text(q.text!.tr(p.language), textAlign: TextAlign.center, textDirection: TextDirection.ltr, style: MidadType.label.style(color: t.inkMuted).copyWith(fontFamily: Fonts.latin)),
        ),
      Semantics(
        label: 'الْجُمْلَةُ الَّتِي رَتَّبْتَهَا',
        child: Container(
          constraints: const BoxConstraints(minHeight: 72),
          padding: const EdgeInsets.symmetric(vertical: Space.s2),
          decoration: BoxDecoration(border: Border(bottom: BorderSide(color: t.lineStrong, width: 2))),
          alignment: AlignmentDirectional.bottomStart,
          child: _ordered.isEmpty
              ? UiText('اِضْغَطْ عَلَى الْكَلِمَاتِ بِالتَّرْتِيبِ', style: MidadType.body.style(color: t.inkMuted))
              : Wrap(spacing: Space.s2, runSpacing: Space.s2, children: [
                  for (final (position, index) in _ordered.indexed)
                    _WordTile(
                      word: words[index],
                      semanticLabel: 'حَذْفُ ${words[index]}',
                      onTap: widget.locked ? null : () => setState(() => _ordered.removeAt(position)),
                    ),
                ]),
        ),
      ),
      Padding(
        padding: const EdgeInsets.symmetric(vertical: Space.s3),
        child: Wrap(alignment: WrapAlignment.center, spacing: Space.s2, runSpacing: Space.s2, children: [
          for (final index in _bankOrder)
            _WordTile(
              word: words[index],
              used: _ordered.contains(index),
              onTap: widget.locked || _ordered.contains(index) ? null : () => setState(() => _ordered.add(index)),
            ),
        ]),
      ),
      if (widget.hinted && words.isNotEmpty)
        _HintBox(child: UiLine(['الْكَلِمَةُ الْأُولَى:', l(words.first, '', '')])),
    ];
  }
}

class _HintBox extends StatelessWidget {
  const _HintBox({required this.child});
  final Widget child;

  @override
  Widget build(BuildContext context) {
    final t = context.tokens;
    return Container(
      margin: const EdgeInsets.symmetric(vertical: Space.s3),
      padding: const EdgeInsets.all(Space.s3),
      decoration: BoxDecoration(color: t.brandSoft, borderRadius: BorderRadius.circular(Radii.md)),
      child: DefaultTextStyle.merge(style: MidadType.caption.style(color: t.brandInk), child: child),
    );
  }
}

/// Bacaan di atas soal pemahaman (sementara tanpa audio per kalimat).
class _ReadingCard extends StatelessWidget {
  const _ReadingCard({required this.question, required this.showTranslation});
  final Question question;
  final bool showTranslation;

  @override
  Widget build(BuildContext context) {
    final t = context.tokens, p = ProfileScope.of(context).profile;
    final lines = question.readingContent?.lines ?? [question.reading!];
    return Container(
      margin: const EdgeInsets.only(bottom: Space.s3),
      padding: const EdgeInsets.all(Space.s3),
      constraints: const BoxConstraints(maxHeight: 210),
      decoration: BoxDecoration(color: t.surface100, border: Border.all(color: t.line, width: 2), borderRadius: BorderRadius.circular(Radii.lg)),
      child: SingleChildScrollView(
        child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
          Row(children: [
            MidadIcon('book', size: 20, color: t.brandInk),
            const SizedBox(width: Space.s2),
            UiText('اِقْرَأْ', style: MidadType.caption.style(color: t.brandInk)),
          ]),
          const SizedBox(height: Space.s2),
          for (final line in lines) ...[
            Text(line.ar, style: MidadType.arSm.style(color: t.ink, size: 20)),
            if (showTranslation && p.translation) Text(line.tr(p.language), textDirection: TextDirection.ltr, style: MidadType.trSm.style(color: t.inkMuted)),
            const SizedBox(height: Space.s1),
          ],
        ]),
      ),
    );
  }
}

/// Teks terjemahan dengan nama pembicara di depannya (percakapan).
Localized _withSpeaker(BuildContext context, Localized text, String? speaker) {
  if (speaker == null) return text;
  final name = ProfileScope.of(context).content.translatedUi(speaker);
  return Localized(text.ar, '${name?.id ?? speaker}: ${text.id}', '${name?.en ?? speaker}: ${text.en}');
}

class _StudyCard extends StatelessWidget {
  const _StudyCard({required this.question});
  final Question question;

  @override
  Widget build(BuildContext context) {
    final t = context.tokens, q = question;
    return MidadCard(
      radius: Radii.xl,
      edge: t.edgeCard,
      padding: const EdgeInsets.all(Space.s3),
      child: Column(children: [
        _StudyPicture(symbol: q.word?.symbol ?? 'book', audioKey: q.word?.audioKey),
        const SizedBox(height: Space.s2),
        if (q.text != null) ...[
          Text(q.text!.ar, textAlign: TextAlign.center, style: MidadType.arLg.style(color: t.ink).copyWith(height: 1.55)),
          Bilingual(Localized('', _withSpeaker(context, q.text!, q.speaker).id, _withSpeaker(context, q.text!, q.speaker).en), force: true, align: TextAlign.center),
        ],
      ]),
    );
  }
}

/// Gambar kartu belajar: ilustrasi adegan bila ada, selain itu ikon atau angka (setara StudyPicture/WordPicture).
/// Maskot pengguna di atas adegan menyusul bersama generator maskot.
class _StudyPicture extends StatelessWidget {
  const _StudyPicture({required this.symbol, this.audioKey});
  final String symbol;
  final String? audioKey;

  @override
  Widget build(BuildContext context) {
    final t = context.tokens, scene = ProfileScope.of(context).content.sceneFor(audioKey);
    final fallback = Transform.rotate(
      angle: -0.07,
      child: Container(
        width: 84,
        height: 84,
        margin: const EdgeInsets.symmetric(vertical: Space.s2),
        alignment: Alignment.center,
        decoration: BoxDecoration(color: t.goldSoft, borderRadius: BorderRadius.circular(Radii.xl)),
        child: Transform.rotate(
          angle: 0.07,
          child: RegExp(r'^\d+$').hasMatch(symbol)
              ? Text(symbol, textDirection: TextDirection.ltr, style: MidadType.numLg.style(color: t.brandInk, size: 44))
              : MidadIcon(symbol, size: 44, color: t.brandInk),
        ),
      ),
    );
    if (scene == null) return ExcludeSemantics(child: fallback);
    return ExcludeSemantics(
      child: ClipOval(
        child: Image.asset(
          'assets/content/vocab/${scene.scene}.webp',
          width: 200,
          height: 200,
          fit: BoxFit.cover,
          errorBuilder: (context, error, stack) => fallback,
        ),
      ),
    );
  }
}

class _Cue extends StatelessWidget {
  const _Cue({required this.question, required this.showTranslation, this.orb, this.revealToggle});
  final Question question;
  final bool showTranslation;
  final Widget? orb;
  final Widget? revealToggle;

  @override
  Widget build(BuildContext context) {
    final t = context.tokens, q = question, speak = q.kind == QuestionKind.speak;
    final cue = Column(
      crossAxisAlignment: speak ? CrossAxisAlignment.start : CrossAxisAlignment.center,
      children: [
        if (q.scene != null) Bilingual(q.scene!, force: true, style: MidadType.caption.style(color: t.brandInk), translationStyle: MidadType.trSm.style()),
        orb ??
            Text.rich(
              TextSpan(children: [
                if (q.speaker != null) TextSpan(text: '${q.speaker}:\n', style: MidadType.label.style(color: t.brandInk)),
                TextSpan(text: q.text!.ar),
              ]),
              textAlign: speak ? TextAlign.start : TextAlign.center,
              style: MidadType.arMd.style(color: t.brandInk).copyWith(height: 1.6),
            ),
        if (showTranslation) Bilingual(Localized('', _withSpeaker(context, q.text!, q.speaker).id, _withSpeaker(context, q.text!, q.speaker).en), align: speak ? TextAlign.start : TextAlign.center),
        ?revealToggle,
      ],
    );
    return Container(
      margin: const EdgeInsets.symmetric(vertical: Space.s2),
      padding: const EdgeInsets.all(Space.s2),
      decoration: BoxDecoration(color: t.brandSoft, borderRadius: BorderRadius.circular(Radii.lg)),
      child: speak
          ? Row(crossAxisAlignment: CrossAxisAlignment.start, children: [
              const MascotView(size: 48, emote: 'think'),
              const SizedBox(width: Space.s3),
              Expanded(child: cue),
            ])
          : cue,
    );
  }
}

class _ListenOrb extends StatelessWidget {
  const _ListenOrb({required this.onTap});
  final VoidCallback? onTap;

  @override
  Widget build(BuildContext context) {
    final t = context.tokens;
    return Semantics(
      label: 'اِسْتَمِعْ إِلَى الْكَلِمَةِ',
      button: true,
      excludeSemantics: true,
      child: Padding(
        padding: const EdgeInsets.symmetric(vertical: Space.s1),
        child: GestureDetector(
          onTap: onTap,
          child: Container(
            width: 58,
            height: 58,
            alignment: Alignment.center,
            decoration: BoxDecoration(color: t.brand, borderRadius: BorderRadius.circular(Radii.lg), boxShadow: [t.edgeBrand.shadow]),
            child: MidadIcon('sound', size: 28, color: t.onBrand),
          ),
        ),
      ),
    );
  }
}

class _AudioControls extends StatelessWidget {
  const _AudioControls({required this.audio, required this.recording});
  final LessonAudio audio;
  final String? recording;

  @override
  Widget build(BuildContext context) {
    final t = context.tokens, asset = recording;
    if (asset == null) {
      final fallback = l('الصَّوْتُ غَيْرُ مُتَاحٍ عَلَى هَذَا الْجِهَازِ، وَمَا زِلْتَ تَسْتَطِيعُ أَنْ تَقْرَأَ وَتُجِيبَ.',
          'Audio tidak tersedia di perangkat ini. Kamu masih bisa membaca dan menjawab.', 'Audio isn\'t available on this device. You can still read and answer.');
      return Padding(
        padding: const EdgeInsets.symmetric(vertical: Space.s3),
        child: Row(crossAxisAlignment: CrossAxisAlignment.start, children: [
          MidadIcon('book', size: 18, color: t.inkMuted),
          const SizedBox(width: Space.s2),
          Expanded(child: Bilingual(fallback, style: MidadType.caption.style(color: t.inkMuted, size: 13), translationStyle: MidadType.trSm.style())),
        ]),
      );
    }
    return Padding(
      padding: const EdgeInsets.symmetric(vertical: Space.s4),
      child: ListenableBuilder(
        listenable: audio,
        builder: (context, _) => Row(mainAxisAlignment: MainAxisAlignment.center, children: [
          _AudioButton(
            label: audio.playing ? 'جَارٍ الْاِسْتِمَاعُ…' : 'اِسْتَمِعْ',
            semantic: 'اِسْتَمِعْ',
            primary: true,
            onTap: () => audio.play(asset),
          ),
          const SizedBox(width: Space.s3),
          _AudioButton(label: 'بِبُطْءٍ', semantic: 'اِسْتَمِعْ بِبُطْءٍ', primary: false, force: true, onTap: () => audio.play(asset, slow: true)),
        ]),
      ),
    );
  }
}

class _AudioButton extends StatelessWidget {
  const _AudioButton({required this.label, required this.semantic, required this.primary, required this.onTap, this.force = false});
  final String label;
  final String semantic;
  final bool primary;
  final bool force;
  final VoidCallback onTap;

  @override
  Widget build(BuildContext context) {
    final t = context.tokens;
    return Semantics(
      label: semantic,
      button: true,
      child: Material(
        color: primary ? t.brandSoft : t.surface100,
        shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(Radii.md), side: BorderSide(color: primary ? t.brandSoft : t.line, width: 2)),
        child: InkWell(
          borderRadius: BorderRadius.circular(Radii.md),
          onTap: onTap,
          child: ConstrainedBox(
            constraints: const BoxConstraints(minHeight: Sizes.touchMin),
            child: Padding(
              padding: const EdgeInsets.symmetric(horizontal: Space.s4, vertical: Space.s1),
              child: Row(mainAxisSize: MainAxisSize.min, children: [
                MidadIcon('sound', color: t.brandInk),
                const SizedBox(width: Space.s2),
                UiText(label, force: force, style: MidadType.label.style(color: t.brandInk, size: primary ? 17 : 13), translationStyle: MidadType.trSm.style(color: t.brandInk, size: 11)),
              ]),
            ),
          ),
        ),
      ),
    );
  }
}

class _Choices extends StatelessWidget {
  const _Choices({required this.question, required this.selected, required this.hidden, required this.locked, required this.onSelect});
  final Question question;
  final String? selected;
  final String? hidden;
  final bool locked;
  final ValueChanged<String> onSelect;

  static const _keys = ['أ', 'ب', 'ج', 'د'];

  @override
  Widget build(BuildContext context) {
    return Padding(
      padding: const EdgeInsets.symmetric(vertical: Space.s3),
      child: Column(children: [
        for (final (i, choice) in question.choices.indexed) ...[
          _AnswerChoice(
            letter: i < _keys.length ? _keys[i] : '${i + 1}',
            choice: choice,
            selected: selected == choice.id,
            eliminated: choice.id == hidden,
            correct: locked && choice.id == question.answer,
            wrong: locked && selected == choice.id && choice.id != question.answer,
            onTap: locked || choice.id == hidden ? null : () => onSelect(choice.id),
          ),
          const SizedBox(height: Space.s2),
        ],
      ]),
    );
  }
}

class _AnswerChoice extends StatelessWidget {
  const _AnswerChoice({
    required this.letter,
    required this.choice,
    required this.selected,
    required this.eliminated,
    required this.correct,
    required this.wrong,
    required this.onTap,
  });

  final String letter;
  final Choice choice;
  final bool selected;
  final bool eliminated;
  final bool correct;
  final bool wrong;
  final VoidCallback? onTap;

  @override
  Widget build(BuildContext context) {
    final t = context.tokens;
    final (bg, line, ink) = correct
        ? (t.successSoft, t.success, t.successInk)
        : wrong
            ? (t.dangerSoft, t.danger, t.dangerInk)
            : selected
                ? (t.brandSoft, t.brand, t.brandInk)
                : (t.surface100, t.line, t.inkMuted);
    final arabic = choice.lang == 'ar';
    final label = Text(
      choice.text,
      textDirection: arabic ? TextDirection.rtl : TextDirection.ltr,
      style: (arabic ? MidadType.arSm.style(color: t.ink).copyWith(height: 1.65) : MidadType.label.style(color: t.ink).copyWith(fontFamily: Fonts.latin, fontSize: 16))
          .copyWith(decoration: eliminated ? TextDecoration.lineThrough : null),
    );
    final mark = correct || wrong
        ? Semantics(
            label: correct ? 'إِجَابَةٌ صَحِيحَةٌ' : 'إِجَابَةٌ غَيْرُ صَحِيحَةٍ',
            child: MidadIcon(correct ? 'check' : 'cross', size: 22, color: ink),
          )
        : Container(
            width: 22,
            height: 22,
            alignment: Alignment.center,
            decoration: BoxDecoration(shape: BoxShape.circle, border: Border.all(color: selected ? t.brandInk : t.inkMuted, width: 2)),
            child: selected ? Container(width: 10, height: 10, decoration: BoxDecoration(shape: BoxShape.circle, color: t.brandInk)) : null,
          );
    return Opacity(
      opacity: eliminated ? .5 : 1,
      child: Semantics(
        inMutuallyExclusiveGroup: true,
        checked: selected,
        enabled: onTap != null,
        child: MidadCard(
          onTap: onTap,
          color: bg,
          borderColor: line,
          radius: Radii.lg,
          edge: Edge3d(3, correct || wrong || selected ? line : t.edgeCard.color),
          padding: const EdgeInsets.symmetric(horizontal: Space.s3, vertical: Space.s1),
          child: ConstrainedBox(
            constraints: const BoxConstraints(minHeight: 46),
            child: Row(children: [
              Container(
                width: 28,
                height: 30,
                alignment: Alignment.center,
                decoration: BoxDecoration(border: Border.all(color: correct || wrong ? ink : t.line, width: 2), borderRadius: BorderRadius.circular(Radii.sm)),
                child: Text(letter, style: MidadType.caption.style(color: correct || wrong ? ink : t.inkMuted, size: 13)),
              ),
              const SizedBox(width: Space.s2),
              Expanded(child: label),
              const SizedBox(width: Space.s2),
              mark,
            ]),
          ),
        ),
      ),
    );
  }
}

/// Tile kata untuk soal susun kalimat (setara `.md-tile`). Tile yang sudah dipakai tampil kosong di bank kata.
class _WordTile extends StatelessWidget {
  const _WordTile({required this.word, required this.onTap, this.used = false, this.semanticLabel});
  final String word;
  final VoidCallback? onTap;
  final bool used;
  final String? semanticLabel;

  @override
  Widget build(BuildContext context) {
    final t = context.tokens;
    return Semantics(
      label: semanticLabel,
      button: true,
      child: MidadCard(
        onTap: onTap,
        color: used ? t.surface200 : t.surface100,
        borderColor: used ? Colors.transparent : t.line,
        radius: Radii.md,
        edge: used ? null : t.edgeCard,
        padding: const EdgeInsets.symmetric(horizontal: Space.s4),
        child: ConstrainedBox(
          constraints: const BoxConstraints(minHeight: Sizes.touchMin - 4),
          child: Text(word, style: MidadType.arMd.style(color: used ? Colors.transparent : t.ink).copyWith(height: 1.7)),
        ),
      ),
    );
  }
}
