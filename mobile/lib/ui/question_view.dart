import 'package:flutter_svg/flutter_svg.dart';
import 'package:material_ui/material_ui.dart';

import '../data/profile_store.dart';
import '../domain/content.dart';
import '../domain/localized.dart';
import '../domain/mascot.dart';
import '../domain/speech.dart';
import '../theme/theme.dart';
import 'bilingual.dart';
import 'button.dart';
import 'lesson_audio.dart';
import 'mascot_view.dart';
import 'page.dart';
import 'speech_input.dart';
import 'midad_icon.dart';
import 'surface.dart';
import 'ui_text.dart';
import 'tour.dart';

/// Isi satu soal, setara app/src/ui/QuestionBody.tsx: kartu belajar, isyarat, rekaman, pilihan jawaban,
/// susun kata, dan latihan bicara, dengan area tindakan di bawah (tombol periksa atau panel umpan balik).
///
/// Soal bicara: maksimal tiga percobaan; bila pengenal suara tidak tersedia, pengguna membaca lantang lalu melanjutkan.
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

  /// Pengenal suara untuk soal bicara; null untuk jenis soal lain.
  SpeechRecognizer? _recognizer;
  int _attempts = 0;
  String _transcript = '';
  Localized? _speechFeedback;

  /// Latihan pelafalan di kartu belajar sedang mendengarkan.
  bool _practiceListening = false;

  /// Audio bacaan kalimat demi kalimat; null bila soal tanpa bacaan atau rekamannya belum lengkap.
  ReadingAudio? _reading;

  Question get q => widget.question;

  @override
  void initState() {
    super.initState();
    if (q.kind == QuestionKind.speak) _recognizer = SpeechRecognizer(_onSpeech)..addListener(() => setState(() {}));
  }

  @override
  void didChangeDependencies() {
    super.didChangeDependencies();
    final clips = q.reading == null ? null : q.readingClips;
    if (_reading == null && clips != null && clips.isNotEmpty) {
      final content = ProfileScope.of(context).content, assets = [for (final c in clips) content.recording(c)];
      if (assets.every((a) => a != null)) _reading = ReadingAudio(assets.cast<String>());
    }
  }

  @override
  void dispose() {
    _recognizer?.dispose();
    _reading?.dispose();
    _audio.dispose();
    super.dispose();
  }

  void _onSpeech(List<String> alternatives) {
    final match = matchSpeech(q.text?.ar ?? '', alternatives);
    setState(() => _transcript = alternatives.isEmpty ? '' : alternatives.first);
    if (match.passed) {
      widget.onAnswer(true, false);
      return;
    }
    final missed = match.missed.join('، ');
    setState(() {
      _attempts++;
      _speechFeedback = l('حَاوِلْ مَرَّةً أُخْرَى. رَاجِعْ: $missed', 'Coba lagi. Perhatikan: $missed', 'Try again. Review: $missed');
    });
  }

  /// Pengenal suara belum terbukti tidak tersedia dan percobaan masih tersisa.
  bool get _canSpeak => _recognizer != null && _recognizer!.supported != false && _attempts < 3;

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
      if (q.reading != null) TourTarget('q-reading', child: _ReadingCard(question: q, showTranslation: !widget.quiz, audio: _reading, disabled: _practiceListening)),
      if (q.kind == QuestionKind.study)
        TourTarget('q-study-card', child: _StudyCard(question: q))
      else if (text != null && q.kind != QuestionKind.order)
        _Cue(
          question: q,
          showTranslation: !widget.quiz && !q.meaningTest && !listening,
          // Soal dengar tidak punya tombol «tampilkan teks»: tulisan Arab baru tampil setelah dijawab (sama dengan web).
          orb: listening && LessonAudio.canPlay(recording) && !widget.locked
              ? TourTarget('q-listen-orb', child: _ListenOrb(onTap: () => _audio.play(recording, text.ar)))
              : null,
        ),
      if (text != null && (q.kind == QuestionKind.study || q.kind == QuestionKind.speak || listening))
        _AudioControls(audio: _audio, recording: recording, text: text.ar, disabled: _practiceListening || (_recognizer?.listening ?? false)),
      if (q.kind == QuestionKind.study && text != null)
        PronunciationPractice(
          text: text.ar,
          onStart: () {
            _audio.stop();
            _reading?.stop();
          },
          onListeningChange: (on) => setState(() => _practiceListening = on),
        ),
      if (q.kind == QuestionKind.choice || listening)
        TourTarget('q-choices', child: _Choices(
          question: q,
          selected: selected,
          hidden: hiddenChoice,
          locked: widget.locked,
          onSelect: (id) => setState(() => _selected = id),
        )),
      if (q.kind == QuestionKind.order) ..._orderBoard(context),
      if (q.kind == QuestionKind.speak) _speechControls(context),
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
                QuestionKind.study => TourTarget('q-study-next', child: MidadButton(expand: true, onPressed: widget.onStudy, child: const UiText('مُتَابَعَة', align: TextAlign.center))),
                QuestionKind.speak => TourTarget('q-speak-skip', child: _skipButton(context)),
                _ => TourTarget('q-check', child: MidadButton(
                    expand: true,
                    onPressed: (q.kind == QuestionKind.order ? _ordered.length == q.words?.length : selected != null)
                        ? () => widget.onAnswer(q.kind == QuestionKind.order ? _orderCorrect() : selected == q.answer, false)
                        : null,
                    child: const UiText('تَحَقَّقْ', align: TextAlign.center),
                  )),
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

  Widget _speechControls(BuildContext context) {
    final t = context.tokens, r = _recognizer!;
    final message = r.error != null ? speechMessage(context, r.error!.key) : _speechFeedback;
    return Padding(
      padding: const EdgeInsets.symmetric(vertical: Space.s4),
      child: Column(children: [
        if (_canSpeak)
          TourTarget('q-mic', child: MicrophoneControl(
            listening: r.listening,
            onToggle: widget.locked
                ? null
                : () {
                    if (r.listening) {
                      r.finish();
                    } else {
                      setState(() {
                        _speechFeedback = null;
                        _transcript = '';
                      });
                      _audio.stop();
                      _reading?.stop();
                      r.start();
                    }
                  },
          ))
        else
          Bilingual(
            _attempts >= 3
                ? l('لَا بَأْسَ. تَابِعْ وَعُدْ إِلَيْهَا لَاحِقًا.', 'Tiga percobaan selesai. Kamu bisa melanjutkan dan berlatih lagi nanti.', 'Three attempts completed. Continue and practice again later.')
                : l('الْمِيكْرُوفُونُ غَيْرُ مُتَاحٍ. اِقْرَأِ الْجُمْلَةَ بِصَوْتٍ مَسْمُوعٍ.', 'Pengenalan suara tidak tersedia. Baca kalimat dengan suara lantang, lalu lanjutkan.',
                    'Speech recognition is unavailable. Read the sentence aloud, then continue.'),
            align: TextAlign.center,
            style: MidadType.body.style(color: t.inkMuted),
          ),
        if (message != null) ...[const SizedBox(height: Space.s3), SpeechStatus(message)],
        if (_canSpeak && message == null) ...[
          const SizedBox(height: Space.s3),
          Bilingual(speechMessage(context, 'note'), force: true, align: TextAlign.center, style: MidadType.caption.style(color: t.inkMuted)),
        ],
        if (r.listening && r.partial.isNotEmpty)
          ...[const SizedBox(height: Space.s3), Transcript(r.partial, live: true)]
        else if (_transcript.isNotEmpty)
          ...[const SizedBox(height: Space.s3), Transcript(_transcript)],
      ]),
    );
  }

  /// Lewati soal bicara (dicatat untuk ulangan). Setelah dua galat mikrofon berturut-turut, tombol ini ditonjolkan.
  Widget _skipButton(BuildContext context) {
    final r = _recognizer!, prominent = _canSpeak && r.errorCount >= 2;
    return MidadButton(
      expand: true,
      variant: prominent ? ButtonVariant.primary : ButtonVariant.secondary,
      onPressed: () {
        _audio.stop();
        r.stop();
        widget.onAnswer(false, true);
      },
      child: prominent
          ? Bilingual(speechMessage(context, 'skip_prominent'), force: true, align: TextAlign.center)
          : UiText(_canSpeak ? 'لَا أَسْتَطِيعُ التَّحَدُّثَ الْآنَ' : 'مُتَابَعَة بِدُونِ مِيكْرُوفُونٍ', align: TextAlign.center),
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
      TourTarget('q-word-answer', child: Semantics(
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
      )),
      TourTarget('q-word-bank', child: Padding(
        padding: const EdgeInsets.symmetric(vertical: Space.s3),
        child: Wrap(alignment: WrapAlignment.center, spacing: Space.s2, runSpacing: Space.s2, children: [
          for (final index in _bankOrder)
            _WordTile(
              word: words[index],
              used: _ordered.contains(index),
              onTap: widget.locked || _ordered.contains(index) ? null : () => setState(() => _ordered.add(index)),
            ),
        ]),
      )),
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

/// Bacaan di atas soal pemahaman, setara kartu bacaan di QuestionBody.tsx dan ReadingText.tsx:
/// tombol dengar seluruh teks (kalimat demi kalimat), pengirim/penerima atau pembicara, dan kalimat aktif disorot.
class _ReadingCard extends StatefulWidget {
  const _ReadingCard({required this.question, required this.showTranslation, required this.audio, required this.disabled});
  final Question question;
  final bool showTranslation;

  /// Null bila rekaman bacaan belum lengkap.
  final ReadingAudio? audio;

  /// Mikrofon latihan sedang aktif.
  final bool disabled;

  @override
  State<_ReadingCard> createState() => _ReadingCardState();
}

class _ReadingCardState extends State<_ReadingCard> {
  final _lineKeys = <int, GlobalKey>{};
  int _shown = -1;

  GlobalKey _key(int i) => _lineKeys.putIfAbsent(i, GlobalKey.new);

  /// Kalimat yang sedang diputar selalu terlihat di dalam kartu.
  void _follow(int index) {
    if (index == _shown) return;
    _shown = index;
    final target = _lineKeys[index]?.currentContext;
    if (index >= 0 && target != null) {
      final reduce = MediaQuery.of(context).disableAnimations;
      Scrollable.ensureVisible(target, alignment: .1, duration: reduce ? Duration.zero : const Duration(milliseconds: 250));
    }
  }

  @override
  Widget build(BuildContext context) {
    final t = context.tokens, store = ProfileScope.of(context), p = store.profile, labels = store.content.readingLabels;
    final audio = widget.audio, q = widget.question, content = q.readingContent;
    final translate = widget.showTranslation && p.translation;
    /// [playing]: indeks klip yang diputar, -1 bila diam. Tanpa [content], klip mengikuti baris terakhir teks.
    Widget body(int playing) {
      final all = content == null ? q.reading!.ar.split('\n') : const <String>[];
      final active = playing < 0 ? -1 : (content == null ? all.length - (audio?.assets.length ?? 0) + playing : playing);
      WidgetsBinding.instance.addPostFrameCallback((_) => _follow(active));
      Widget line(int i, Widget child) => Container(
            key: _key(i),
            width: double.infinity,
            margin: const EdgeInsets.symmetric(vertical: 1),
            padding: const EdgeInsets.symmetric(horizontal: Space.s2, vertical: Space.s1),
            decoration: BoxDecoration(color: i == active ? t.brandSoft : null, borderRadius: BorderRadius.circular(Radii.sm)),
            child: child,
          );
      if (content == null) {
        return Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
          for (final (i, text) in all.indexed) line(i, Text(text, style: MidadType.arSm.style(color: t.ink).copyWith(height: 1.75))),
          if (translate) Bilingual(Localized('', q.reading!.id, q.reading!.en)),
        ]);
      }
      final message = content.isMessage;
      Widget person(Localized label, Localized name) => Row(crossAxisAlignment: CrossAxisAlignment.baseline, textBaseline: TextBaseline.alphabetic, children: [
            Bilingual(label, style: MidadType.caption.style(color: t.inkMuted).copyWith(fontFamily: Fonts.arabic, fontWeight: FontWeight.w500)),
            const SizedBox(width: Space.s2),
            Flexible(
              child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
                Text(name.ar, style: MidadType.bodyLg.style(color: t.ink, weight: 700).copyWith(fontFamily: Fonts.arabic)),
                if (translate) Text(name.tr(p.language), textDirection: TextDirection.ltr, style: MidadType.trSm.style(color: t.inkMuted, size: 12)),
              ]),
            ),
          ]);
      return Column(crossAxisAlignment: CrossAxisAlignment.stretch, children: [
        Container(
          padding: const EdgeInsets.only(bottom: Space.s2),
          margin: const EdgeInsets.only(bottom: Space.s2),
          decoration: BoxDecoration(border: Border(bottom: BorderSide(color: t.line))),
          child: Wrap(spacing: Space.s6, runSpacing: Space.s1, children: [
            person(message ? l('مِنْ', 'Dari', 'From') : l('الْمُتَحَدِّثُ', 'Pembicara', 'Speaker'), content.speaker),
            if (message && content.recipient != null) person(l('إِلَى', 'Untuk', 'To'), content.recipient!),
          ]),
        ),
        for (final (i, sentence) in content.lines.indexed)
          line(
            i,
            Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
              Text.rich(
                TextSpan(children: [
                  TextSpan(text: '${content.speaker.ar}: ', style: const TextStyle(fontWeight: FontWeight.w700)),
                  TextSpan(text: sentence.ar),
                ]),
                style: MidadType.arSm.style(color: t.ink).copyWith(height: 1.75),
              ),
              if (translate)
                Text('${content.speaker.tr(p.language)}: ${sentence.tr(p.language)}', textDirection: TextDirection.ltr, style: MidadType.trSm.style(color: t.inkMuted)),
            ]),
          ),
      ]);
    }

    Widget listenButton() {
      final playing = audio!.state == ReadingAudioState.playing, label = labels[playing ? 'stop' : 'listen'];
      return Semantics(
        label: (playing ? labels['stop'] : labels['listenAria'])?.ar,
        button: true,
        toggled: playing,
        enabled: !widget.disabled,
        excludeSemantics: true,
        child: Opacity(
          opacity: widget.disabled ? .5 : 1,
          child: Material(
            color: playing ? t.brand : t.brandSoft,
            shape: StadiumBorder(side: BorderSide(color: t.brand, width: 2)),
            child: InkWell(
              customBorder: const StadiumBorder(),
              onTap: widget.disabled ? null : audio.toggle,
              child: ConstrainedBox(
                constraints: const BoxConstraints(minHeight: 44),
                child: Padding(
                  padding: const EdgeInsets.symmetric(horizontal: Space.s4, vertical: 2),
                  child: Row(mainAxisSize: MainAxisSize.min, children: [
                    MidadIcon(playing ? 'stop' : 'sound', size: 18, color: playing ? t.surface000 : t.brandInk),
                    const SizedBox(width: Space.s2),
                    if (label != null)
                      Bilingual(label, style: MidadType.label.style(color: playing ? t.surface000 : t.brandInk, size: 15), translationStyle: MidadType.trSm.style(color: playing ? t.surface000 : t.brandInk, size: 11)),
                  ]),
                ),
              ),
            ),
          ),
        ),
      );
    }

    final card = Container(
      margin: const EdgeInsets.only(bottom: Space.s3),
      constraints: const BoxConstraints(maxHeight: 230),
      decoration: BoxDecoration(color: t.surface100, border: Border.all(color: t.line, width: 2), borderRadius: BorderRadius.circular(Radii.lg)),
      child: Column(crossAxisAlignment: CrossAxisAlignment.stretch, children: [
        Padding(
          padding: const EdgeInsets.fromLTRB(Space.s3, Space.s2, Space.s3, Space.s1),
          child: Row(children: [
            MidadIcon('book', size: 20, color: t.brandInk),
            const SizedBox(width: Space.s2),
            Expanded(child: UiText('اِقْرَأْ', style: MidadType.caption.style(color: t.brandInk))),
            if (audio != null) TourTarget('q-reading-listen', child: listenButton()),
          ]),
        ),
        if (audio != null && audio.state == ReadingAudioState.failed && labels['error'] != null)
          Padding(
            padding: const EdgeInsets.symmetric(horizontal: Space.s3),
            child: Semantics(liveRegion: true, child: Bilingual(labels['error']!, force: true, style: MidadType.caption.style(color: t.ink, size: 13))),
          ),
        Flexible(
          child: Semantics(
            label: 'نَصُّ الْقِرَاءَةِ',
            child: SingleChildScrollView(
              padding: const EdgeInsets.fromLTRB(Space.s2, 0, Space.s2, Space.s2),
              child: audio == null ? body(-1) : ListenableBuilder(listenable: audio, builder: (context, _) => body(audio.index)),
            ),
          ),
        ),
      ]),
    );
    return audio == null ? card : ListenableBuilder(listenable: audio, builder: (context, _) => card);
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
    return ExcludeSemantics(child: _WordScene(scene: scene, sceneKey: _sceneKey(audioKey), fallback: fallback));
  }

  /// `w01/v05` → `w1-v05`, kunci penempatan khusus di [_WordScene].
  static String? _sceneKey(String? audioKey) {
    final m = audioKey == null ? null : RegExp(r'^w0*(\d+)/(v\d+)$').firstMatch(audioKey);
    return m == null ? null : 'w${m[1]}-${m[2]}';
  }
}

/// Posisi maskot dalam persen lebar lencana: [floor] garis tanah, atas kotak = floor − 0,9375 × size.
class _Slot {
  const _Slot(this.size, this.left, this.floor, [this.flip = false]);
  final double size, left, floor;
  final bool flip;
}

/// Ilustrasi kosakata (setara WordScene.tsx): latar adegan dengan maskot pilihan pengguna di atasnya, teman pendamping
/// pada adegan berdua (kucing, atau Hudhud bila pengguna memilih kucing), dan emoji penanda makna. Dipotong bulat.
class _WordScene extends StatelessWidget {
  const _WordScene({required this.scene, required this.sceneKey, required this.fallback});
  final SceneDef scene;
  final String? sceneKey;
  final Widget fallback;

  static const _solo = _Slot(80, 10, 84);
  static const _override = {'w1-v10': _Slot(64, 18, 90), 'w2-v05': _Slot(62, 0, 92), 'w2-v14': _Slot(58, 22, 90)};
  static const _duo = [_Slot(62, -6, 88), _Slot(58, 50, 88, true)];
  static const _corner = _Slot(40, 6, 92);

  List<_Slot> get _slots => switch (scene.mode) {
        'none' => const [],
        'duo' => _duo,
        'pojok' => const [_corner],
        _ => [_override[sceneKey] ?? _solo],
      };

  @override
  Widget build(BuildContext context) {
    final store = ProfileScope.of(context), art = store.content.mascot, t = context.tokens;
    final user = art.validate({...store.profile.mascot, 'emote': ?scene.emote});
    final friend = art.validate({'animal': user.animal == 'cat' ? 'hudhud' : 'cat', if (scene.friendFemale) 'mark': 'female'});
    final side = (MediaQuery.sizeOf(context).height * .27).clamp(120.0, 176.0);
    final slots = _slots;
    Widget place(_Slot s, MascotConfig cfg) {
      final w = side * s.size / 100;
      final picture = MascotPicture(cfg, size: w);
      return Positioned(
        left: side * s.left / 100,
        top: side * (s.floor - .9375 * s.size) / 100,
        width: w,
        height: w,
        child: s.flip ? Transform.flip(flipX: true, child: picture) : picture,
      );
    }

    return Padding(
      padding: const EdgeInsets.only(top: Space.s1, bottom: Space.s2),
      child: ClipOval(
        child: SizedBox(
          width: side,
          height: side,
          child: Stack(textDirection: TextDirection.ltr, children: [
            Positioned.fill(
              child: Image.asset('assets/content/vocab/${scene.scene}.webp', fit: BoxFit.cover, errorBuilder: (context, error, stack) => fallback),
            ),
            if (slots.isNotEmpty) place(slots[0], user),
            if (slots.length > 1) place(slots[1], friend),
            if (scene.emoji != null)
              Positioned(
                top: side * .14,
                // Ujung baris (inline-end) pada tata letak kanan-ke-kiri adalah sisi kiri.
                left: side * .16,
                width: side * .22,
                height: side * .22,
                child: Container(
                  alignment: Alignment.center,
                  decoration: BoxDecoration(
                    shape: BoxShape.circle,
                    color: t.surface100,
                    border: Border.all(color: t.lineStrong, width: 2),
                    boxShadow: [t.edgeCard.shadow],
                  ),
                  child: SvgPicture.asset('assets/content/emoji/${scene.emoji}.svg', width: side * .22 * .66, height: side * .22 * .66),
                ),
              ),
          ]),
        ),
      ),
    );
  }
}

class _Cue extends StatelessWidget {
  const _Cue({required this.question, required this.showTranslation, this.orb});
  final Question question;
  final bool showTranslation;
  final Widget? orb;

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
      ],
    );
    final box = Container(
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
    return speak ? TourTarget('q-dialogue-cue', child: box) : box;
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
  const _AudioControls({required this.audio, required this.recording, required this.text, this.disabled = false});
  final LessonAudio audio;
  final String? recording;

  /// Teks yang dibacakan suara perangkat bila rekaman tidak ada.
  final String text;

  /// Mikrofon sedang aktif.
  final bool disabled;

  @override
  Widget build(BuildContext context) {
    final t = context.tokens, asset = recording;
    if (!LessonAudio.canPlay(asset)) {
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
          TourTarget('q-listen-btn', child: _AudioButton(
            label: audio.playing ? 'جَارٍ الْاِسْتِمَاعُ…' : 'اِسْتَمِعْ',
            semantic: 'اِسْتَمِعْ',
            primary: true,
            onTap: disabled ? null : () => audio.play(asset, text),
          )),
          const SizedBox(width: Space.s3),
          TourTarget('q-slow-btn', child: _AudioButton(label: 'بِبُطْءٍ', semantic: 'اِسْتَمِعْ بِبُطْءٍ', primary: false, force: true, onTap: disabled ? null : () => audio.play(asset, text, slow: true))),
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
  final VoidCallback? onTap;

  @override
  Widget build(BuildContext context) {
    final t = context.tokens;
    return Semantics(
      label: semantic,
      button: true,
      enabled: onTap != null,
      child: Opacity(
        opacity: onTap == null ? .5 : 1,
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
