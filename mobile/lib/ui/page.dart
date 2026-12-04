import 'package:material_ui/material_ui.dart';

import '../data/profile_store.dart';
import '../domain/localized.dart';
import '../theme/theme.dart';
import 'bilingual.dart';
import 'midad_icon.dart';
import 'ui_text.dart';

/// Halaman yang dapat digulir dengan lebar isi maksimal 480 px dan jarak tepi layar HP (setara `.screen`).
class MidadPage extends StatelessWidget {
  const MidadPage({super.key, required this.children});

  final List<Widget> children;

  @override
  Widget build(BuildContext context) {
    return Align(
      alignment: Alignment.topCenter,
      child: ConstrainedBox(
        constraints: const BoxConstraints(maxWidth: Sizes.screenMax),
        child: ListView(padding: const EdgeInsets.fromLTRB(Space.s5, Space.s6, Space.s5, Space.s8), children: children),
      ),
    );
  }
}

/// Tautan kembali kecil di atas halaman, mis. «‹ رِحْلَتِي».
class BackLink extends StatelessWidget {
  const BackLink({super.key, this.label, this.title, required this.onTap}) : assert(label != null || title != null);

  /// Teks UI (diterjemahkan lewat ui.json), mis. «رِحْلَتِي».
  final String? label;

  /// Atau teks lengkap, mis. judul wahdah.
  final Localized? title;
  final VoidCallback onTap;

  @override
  Widget build(BuildContext context) {
    final t = context.tokens;
    return Align(
      alignment: AlignmentDirectional.centerStart,
      child: InkWell(
        borderRadius: BorderRadius.circular(Radii.sm),
        onTap: onTap,
        child: ConstrainedBox(
          constraints: const BoxConstraints(minHeight: Sizes.touchMin),
          child: Row(
            mainAxisSize: MainAxisSize.min,
            children: [
              MidadIcon('back', size: 20, color: t.inkMuted, stroke: 2),
              const SizedBox(width: Space.s1),
              Flexible(
                child: title != null
                    ? Bilingual(title!, style: MidadType.body.style(color: t.inkMuted), translationStyle: MidadType.trSm.style())
                    : UiText(label!, style: MidadType.body.style(color: t.inkMuted)),
              ),
            ],
          ),
        ),
      ),
    );
  }
}

/// Judul bagian dengan isi tambahan di ujungnya (mis. «1 / 3»), setara `.section-heading`.
class SectionHeading extends StatelessWidget {
  const SectionHeading(this.title, {super.key, this.trailing, this.force = false});

  final Localized title;
  final Widget? trailing;
  final bool force;

  @override
  Widget build(BuildContext context) {
    return Row(
      children: [
        Expanded(
          child: Bilingual(
            title,
            force: force,
            style: MidadType.titleMd.style(color: context.tokens.ink),
            translationStyle: MidadType.trSm.style(),
          ),
        ),
        if (trailing != null) ...[const SizedBox(width: Space.s3), trailing!],
      ],
    );
  }
}

/// Angka statistik atau posisi (Nunito tebal, kiri-ke-kanan), setara `.number`.
class NumberText extends StatelessWidget {
  const NumberText(this.value, {super.key, this.color, this.style = MidadType.number});

  final Object value;
  final Color? color;
  final TypeStyle style;

  @override
  Widget build(BuildContext context) =>
      Text('$value', textDirection: TextDirection.ltr, style: style.style(color: color ?? DefaultTextStyle.of(context).style.color));
}

/// Angka di dalam [UiLine].
class Digits {
  const Digits(this.value);
  final Object value;
}

/// Satu baris yang menggabungkan beberapa teks UI, angka, dan pemisah, dengan satu baris terjemahan di bawahnya.
///
/// Bagian berupa `String` diterjemahkan lewat ui.json (pemisah seperti «·» ikut di terjemahan), [Localized] dipakai apa adanya,
/// dan [Digits] tampil kiri-ke-kanan. Contoh: `UiLine(['الْجَلْسَةُ', Digits('1/3'), '·', 'السُّؤَالُ', Digits('4/40')])`.
class UiLine extends StatelessWidget {
  const UiLine(this.parts, {super.key, this.style, this.translationStyle, this.force = false});

  final List<Object> parts;
  final TextStyle? style;
  final TextStyle? translationStyle;
  final bool force;

  static final _arabic = RegExp('[\u0600-\u06FF]');

  @override
  Widget build(BuildContext context) {
    final content = ProfileScope.of(context).content;
    String ar(Object part) => switch (part) {
          Digits(:final value) => ltrNumber(value),
          final Localized text => text.ar,
          _ => '$part',
        };
    String tr(Object part, Language language) => switch (part) {
          Digits(:final value) => '$value',
          final Localized text => text.tr(language),
          final String text => content.translatedUi(text)?.tr(language) ?? (_arabic.hasMatch(text) ? '' : text),
          _ => '$part',
        };
    String join(Iterable<String> texts) => texts.where((s) => s.isNotEmpty).join(' ');
    return Bilingual(
      Localized(join(parts.map(ar)), join(parts.map((p) => tr(p, Language.id))), join(parts.map((p) => tr(p, Language.en)))),
      style: style,
      translationStyle: translationStyle,
      force: force,
    );
  }
}

/// Bagian yang bisa dibuka dan ditutup (setara `<details>`), mis. «مَا سَأَتَعَلَّمُهُ».
class Disclosure extends StatefulWidget {
  const Disclosure({super.key, required this.summary, required this.child, this.divider = true});

  final Widget summary;
  final Widget child;

  /// Garis tipis di atas, seperti `.unit-note`.
  final bool divider;

  @override
  State<Disclosure> createState() => _DisclosureState();
}

class _DisclosureState extends State<Disclosure> {
  bool _open = false;

  @override
  Widget build(BuildContext context) {
    final t = context.tokens;
    final duration = MediaQuery.of(context).disableAnimations ? Duration.zero : const Duration(milliseconds: 150);
    return Container(
      decoration: widget.divider ? BoxDecoration(border: Border(top: BorderSide(color: t.line))) : null,
      padding: const EdgeInsets.symmetric(vertical: Space.s2),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.stretch,
        children: [
          Semantics(
            button: true,
            expanded: _open,
            child: InkWell(
              borderRadius: BorderRadius.circular(Radii.sm),
              onTap: () => setState(() => _open = !_open),
              child: ConstrainedBox(
                constraints: const BoxConstraints(minHeight: Sizes.touchMin),
                child: Row(
                  children: [
                    AnimatedRotation(
                      turns: _open ? -.25 : 0,
                      duration: duration,
                      child: Transform.flip(flipX: true, child: MidadIcon('back', size: 18, color: t.brandInk)),
                    ),
                    const SizedBox(width: Space.s2),
                    Expanded(child: DefaultTextStyle.merge(style: MidadType.label.style(color: t.brandInk), child: widget.summary)),
                  ],
                ),
              ),
            ),
          ),
          AnimatedSize(
            duration: duration,
            alignment: Alignment.topCenter,
            child: _open ? Padding(padding: const EdgeInsets.only(top: Space.s2, bottom: Space.s4), child: widget.child) : const SizedBox(width: double.infinity),
          ),
        ],
      ),
    );
  }
}
