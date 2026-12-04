import 'package:material_ui/material_ui.dart';

import 'logo.dart';

/// Maskot pengguna (setara `Mascot` di app/src/ui/Common.tsx).
///
/// SEMENTARA: generator SVG maskot (`design-system/assets/maskot/mascot.mjs`) baru dipindah ke Dart di langkah 7.
/// Sampai saat itu, tempat maskot memakai simbol Hudhud agar tata letak halaman sudah benar.
class MascotView extends StatelessWidget {
  const MascotView({super.key, this.size = 68, this.emote});

  final double size;

  /// Ekspresi maskot (`cheer`, `think`, ...); dipakai setelah generator maskot tersedia.
  final String? emote;

  @override
  Widget build(BuildContext context) => ExcludeSemantics(child: HudhudMark(width: size, height: size * .75));
}
