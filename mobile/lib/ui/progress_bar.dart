import 'package:material_ui/material_ui.dart';

import '../theme/theme.dart';

/// Bilah kemajuan 0–100, terisi dari kanan (awal baris RTL), setara `.progress` di web.
class ProgressBar extends StatelessWidget {
  const ProgressBar({super.key, required this.value, this.height = 10, this.label});

  final num value;
  final double height;

  /// Nama aksesibel, mis. «تَقَدُّمُ الْوَحْدَةِ».
  final String? label;

  @override
  Widget build(BuildContext context) {
    final t = context.tokens, v = value.clamp(0, 100) / 100;
    return Semantics(
      label: label,
      value: '${(v * 100).round()}%',
      child: ClipRRect(
        borderRadius: BorderRadius.circular(Radii.pill),
        child: Container(
          height: height,
          color: t.surface200,
          alignment: AlignmentDirectional.centerStart,
          child: TweenAnimationBuilder<double>(
            tween: Tween(end: v.toDouble()),
            duration: MediaQuery.of(context).disableAnimations ? Duration.zero : const Duration(milliseconds: 200),
            builder: (context, factor, _) => FractionallySizedBox(
              widthFactor: factor,
              heightFactor: 1,
              child: DecoratedBox(decoration: BoxDecoration(color: t.brand, borderRadius: BorderRadius.circular(Radii.pill))),
            ),
          ),
        ),
      ),
    );
  }
}
