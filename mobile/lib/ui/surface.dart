import 'dart:ui' show PathMetric;

import 'package:material_ui/material_ui.dart';

import '../theme/theme.dart';

/// Kartu Midad: latar, garis tepi 2 px, sudut membulat, dan tepi 3D opsional di bawahnya.
/// Bila [onTap] diisi, seluruh kartu dapat ditekan (setara kartu berupa tautan di web).
class MidadCard extends StatelessWidget {
  const MidadCard({
    super.key,
    required this.child,
    this.onTap,
    this.color,
    this.borderColor,
    this.borderWidth = 2,
    this.radius = Radii.lg,
    this.padding = const EdgeInsets.all(Space.s4),
    this.edge,
    this.dashed = false,
  });

  final Widget child;
  final VoidCallback? onTap;

  /// Latar; bawaan `surface100`.
  final Color? color;

  /// Garis tepi; bawaan `line`.
  final Color? borderColor;
  final double borderWidth;
  final double radius;
  final EdgeInsetsGeometry padding;

  /// Tepi 3D di bawah kartu, mis. `t.edgeCard`.
  final Edge3d? edge;

  /// Garis tepi putus-putus (peti harta yang belum dibuka).
  final bool dashed;

  @override
  Widget build(BuildContext context) {
    final t = context.tokens, line = borderColor ?? t.line, shape = BorderRadius.circular(radius);
    Widget content = Padding(padding: padding, child: child);
    if (dashed) content = CustomPaint(foregroundPainter: _DashedBorder(line, borderWidth, radius), child: content);
    return DecoratedBox(
      decoration: BoxDecoration(borderRadius: shape, boxShadow: edge == null ? null : [edge!.shadow]),
      child: Material(
        color: color ?? t.surface100,
        clipBehavior: Clip.antiAlias,
        shape: RoundedRectangleBorder(borderRadius: shape, side: dashed ? BorderSide.none : BorderSide(color: line, width: borderWidth)),
        child: onTap == null ? content : InkWell(onTap: onTap, child: content),
      ),
    );
  }
}

class _DashedBorder extends CustomPainter {
  const _DashedBorder(this.color, this.width, this.radius);
  final Color color;
  final double width;
  final double radius;

  @override
  void paint(Canvas canvas, Size size) {
    final paint = Paint()
      ..color = color
      ..strokeWidth = width
      ..style = PaintingStyle.stroke;
    final inset = width / 2;
    final path = Path()..addRRect(RRect.fromRectAndRadius(Rect.fromLTWH(inset, inset, size.width - width, size.height - width), Radius.circular(radius)));
    const dash = 8.0, gap = 6.0;
    for (final PathMetric metric in path.computeMetrics()) {
      for (var d = 0.0; d < metric.length; d += dash + gap) {
        canvas.drawPath(metric.extractPath(d, d + dash), paint);
      }
    }
  }

  @override
  bool shouldRepaint(_DashedBorder old) => old.color != color || old.width != width || old.radius != radius;
}
