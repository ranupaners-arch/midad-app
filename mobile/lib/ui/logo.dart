import 'package:flutter_svg/flutter_svg.dart';
import 'package:material_ui/material_ui.dart';

import '../theme/theme.dart';

/// Simbol Hudhud ض (versi kecil 48–96 px), sama dengan `HudhudMark` di app/src/ui/Icon.tsx.
/// Terang: badan teal dan jambul emas tua. Gelap: badan krem dan jambul emas (versi terbalik PANDUAN-LOGO.md).
class HudhudMark extends StatelessWidget {
  const HudhudMark({super.key, this.width = 52, this.height = 39});

  final double width;
  final double height;

  static String _hex(Color c) => '#${(c.toARGB32() & 0xFFFFFF).toRadixString(16).padLeft(6, '0')}';

  @override
  Widget build(BuildContext context) {
    const light = MidadTokens.light;
    final dark = Theme.of(context).brightness == Brightness.dark;
    final body = _hex(dark ? light.surface000 : light.brand), crest = _hex(dark ? light.gold : light.goldStrong);
    const feather = 'd="M0-4C0-4-10-29-10-38A10 10 0 0 1 10-38C10-29 0-4 0-4Z"';
    return SvgPicture.string(
      '<svg viewBox="10 29 243 180"><g transform="translate(8 -2) scale(0.93)">'
      '<path fill="$body" d="M4 140L24 128.5V170A36 34 0 0 0 96 170V150L116 138.5V170A56 56 0 0 1 4 170Z"/>'
      '<path fill="$body" fill-rule="evenodd" d="M178 112C224 118 238 184 186 204C150 216 104 206 102 174C101 150 134 126 178 112ZM172 140C200 146 206 176 180 184C156 191 128 187 126 174C125 162 146 150 172 140Z"/>'
      '<g transform="translate(196 102)">'
      '<path fill="$crest" transform="translate(-4 -18) rotate(6)" $feather/>'
      '<path fill="$crest" transform="translate(-4 -18) rotate(-26)" $feather/>'
      '<path fill="$crest" transform="translate(-4 -18) rotate(-58)" $feather/>'
      '<path fill="$body" fill-rule="evenodd" d="M0-26A26 26 0 1 0 0.01-26ZM9-14A5 5 0 1 0 9.01-14Z"/>'
      '<path fill="$body" d="M14-12Q46-12 66 18Q44 4 16 6Z"/>'
      '</g></g></svg>',
      width: width,
      height: height,
      excludeFromSemantics: true,
    );
  }
}
