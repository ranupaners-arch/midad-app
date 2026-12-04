import 'package:material_ui/material_ui.dart';

import '../data/profile_store.dart';
import '../domain/localized.dart';
import '../theme/theme.dart';

/// Teks Arab dengan terjemahan di bawahnya, setara komponen `Text` di app/src/ui/Common.tsx.
/// Terjemahan tampil bila tombol terjemahan menyala, atau selalu bila [force].
class Bilingual extends StatelessWidget {
  const Bilingual(this.text, {super.key, this.style, this.translationStyle, this.force = false, this.align = TextAlign.start});

  final Localized text;
  final TextStyle? style;

  /// Penyesuaian gaya terjemahan (mis. ukuran lebih kecil di bilah navigasi).
  final TextStyle? translationStyle;
  final bool force;
  final TextAlign align;

  @override
  Widget build(BuildContext context) {
    final profile = ProfileScope.of(context).profile;
    final showTranslation = (force || profile.translation) && text.tr(profile.language).isNotEmpty;
    final crossAxis = align == TextAlign.center ? CrossAxisAlignment.center : CrossAxisAlignment.start;
    final translation = MidadType.trMd
        .style(color: context.tokens.inkMuted)
        .merge(TranslationStyle.of(context))
        .merge(translationStyle);
    return Column(
      crossAxisAlignment: crossAxis,
      mainAxisSize: MainAxisSize.min,
      children: [
        if (text.ar.isNotEmpty) Text(text.ar, style: style, textAlign: align, textDirection: TextDirection.rtl),
        if (showTranslation) Text(text.tr(profile.language), textAlign: align, textDirection: TextDirection.ltr, style: translation),
      ],
    );
  }
}

/// Gaya terjemahan untuk semua [Bilingual] di bawahnya, mis. tombol (warna ikut tombol, ukuran tr-sm)
/// atau label kartu (tr-sm). Setara aturan `.translation` per wadah di CSS web.
class TranslationStyle extends InheritedWidget {
  const TranslationStyle({super.key, required this.style, required super.child});

  final TextStyle style;

  static TextStyle? of(BuildContext context) => context.dependOnInheritedWidgetOfExactType<TranslationStyle>()?.style;

  @override
  bool updateShouldNotify(TranslationStyle old) => old.style != style;
}
