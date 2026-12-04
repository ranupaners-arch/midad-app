import 'package:material_ui/material_ui.dart';

import '../theme/theme.dart';

/// Kontrol yang bisa diketuk, difokuskan keyboard, dan ditekan pembaca layar dengan satu nama.
///
/// Pakai ini untuk kontrol buatan sendiri (bukan `IconButton` atau `InkWell`). Bila [label] diisi, isi [child] tidak
/// dibacakan dan [label] menjadi nama aksesibelnya; bila tidak, teks di dalam [child] digabung menjadi namanya. Saat difokuskan keyboard, cincin `focus` 3 px digambar di sekelilingnya.
class Tappable extends StatefulWidget {
  const Tappable({
    super.key,
    this.label,
    required this.onTap,
    required this.child,
    this.radius = Radii.md,
    this.toggled,
    this.selected,
    this.onPressChanged,
  });

  final String? label;

  /// Null berarti nonaktif.
  final VoidCallback? onTap;
  final Widget child;
  final double radius;
  final bool? toggled;
  final bool? selected;

  /// Dipanggil saat jari menekan dan melepas (efek tombol 3D).
  final ValueChanged<bool>? onPressChanged;

  @override
  State<Tappable> createState() => _TappableState();
}

class _TappableState extends State<Tappable> {
  bool _focused = false;

  @override
  Widget build(BuildContext context) {
    final enabled = widget.onTap != null, t = context.tokens;
    final control = Semantics(
      label: widget.label,
      button: true,
      enabled: enabled,
      toggled: widget.toggled,
      selected: widget.selected,
      onTap: widget.onTap,
      excludeSemantics: widget.label != null,
      child: FocusableActionDetector(
        enabled: enabled,
        mouseCursor: enabled ? SystemMouseCursors.click : MouseCursor.defer,
        onShowFocusHighlight: (v) => setState(() => _focused = v),
        actions: {ActivateIntent: CallbackAction<ActivateIntent>(onInvoke: (_) => widget.onTap?.call())},
        child: GestureDetector(
          behavior: HitTestBehavior.opaque,
          excludeFromSemantics: true,
          onTapDown: enabled ? (_) => widget.onPressChanged?.call(true) : null,
          onTapUp: enabled ? (_) => widget.onPressChanged?.call(false) : null,
          onTapCancel: enabled ? () => widget.onPressChanged?.call(false) : null,
          onTap: widget.onTap,
          child: Container(
            foregroundDecoration: _focused
                ? BoxDecoration(borderRadius: BorderRadius.circular(widget.radius + 2), border: Border.all(color: t.focus, width: 3))
                : null,
            child: widget.child,
          ),
        ),
      ),
    );
    return widget.label == null ? MergeSemantics(child: control) : control;
  }
}
