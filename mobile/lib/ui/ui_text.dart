import 'package:flutter/foundation.dart';
import 'package:material_ui/material_ui.dart';

import '../data/profile_store.dart';
import '../domain/localized.dart';
import 'bilingual.dart';

/// Teks antarmuka berbahasa Arab dengan terjemahan dari ui.json, setara `UiText` di app/src/ui/UiText.tsx.
class UiText extends StatelessWidget {
  const UiText(this.text, {super.key, this.style, this.translationStyle, this.force = false, this.align = TextAlign.start});

  final String text;
  final TextStyle? style;
  final TextStyle? translationStyle;
  final bool force;
  final TextAlign align;

  @override
  Widget build(BuildContext context) {
    final value = ProfileScope.of(context).content.translatedUi(text);
    if (value == null && kDebugMode) debugPrint('[midad] terjemahan UI belum ada: $text');
    return Bilingual(value ?? Localized(text, '', ''), style: style, translationStyle: translationStyle, force: force, align: align);
  }
}
