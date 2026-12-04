import 'package:material_ui/material_ui.dart';

import '../theme/theme.dart';
import 'bilingual.dart';

enum ButtonVariant { primary, secondary, gold, success, danger, ghost }

/// Tombol Midad dengan tepi 3D, setara `.md-btn` di design-system/components/components.css:
/// saat ditekan tombol turun 4 px dan tepinya hilang (80 ms).
class MidadButton extends StatefulWidget {
  const MidadButton({
    super.key,
    required this.child,
    required this.onPressed,
    this.variant = ButtonVariant.primary,
    this.expand = false,
    this.semanticLabel,
  });

  final Widget child;

  /// Null berarti tombol nonaktif.
  final VoidCallback? onPressed;
  final ButtonVariant variant;

  /// Selebar wadahnya.
  final bool expand;
  final String? semanticLabel;

  @override
  State<MidadButton> createState() => _MidadButtonState();
}

class _MidadButtonState extends State<MidadButton> {
  bool _pressed = false;

  void _press(bool value) {
    if (widget.onPressed != null && _pressed != value) setState(() => _pressed = value);
  }

  @override
  Widget build(BuildContext context) {
    final t = context.tokens, enabled = widget.onPressed != null;
    final (bg, fg, edge, line) = !enabled
        ? (t.surface200, t.inkMuted, null, Colors.transparent)
        : switch (widget.variant) {
            ButtonVariant.primary => (t.brand, t.onBrand, t.edgeBrand, Colors.transparent),
            ButtonVariant.secondary => (t.surface100, t.brandInk, t.edgeCard, t.line),
            ButtonVariant.gold => (t.gold, t.onGold, t.edgeGold, Colors.transparent),
            ButtonVariant.success => (t.success, t.onSuccess, t.edgeSuccess, Colors.transparent),
            ButtonVariant.danger => (t.danger, t.onDanger, t.edgeDanger, Colors.transparent),
            ButtonVariant.ghost => (Colors.transparent, t.brandInk, null, Colors.transparent),
          };
    final lift = edge?.height ?? 0;
    return Semantics(
      button: true,
      enabled: enabled,
      label: widget.semanticLabel,
      child: Padding(
        padding: EdgeInsets.only(bottom: lift),
        child: GestureDetector(
          onTapDown: (_) => _press(true),
          onTapUp: (_) => _press(false),
          onTapCancel: () => _press(false),
          onTap: widget.onPressed,
          child: AnimatedContainer(
            duration: const Duration(milliseconds: 80),
            curve: Curves.ease,
            transform: Matrix4.translationValues(0, _pressed ? lift : 0, 0),
            constraints: BoxConstraints(minHeight: Sizes.buttonH, minWidth: widget.expand ? double.infinity : 0),
            padding: const EdgeInsets.symmetric(horizontal: Space.s5),
            decoration: BoxDecoration(
              color: bg,
              borderRadius: BorderRadius.circular(Radii.md),
              border: Border.all(color: line, width: 2),
              boxShadow: edge == null || _pressed ? null : [edge.shadow],
            ),
            child: DefaultTextStyle.merge(
              style: MidadType.label.style(color: fg),
              textAlign: TextAlign.center,
              child: TranslationStyle(
                style: MidadType.trSm.style(color: fg),
                child: IconTheme.merge(
                  data: IconThemeData(color: fg),
                  child: Row(
                    mainAxisSize: widget.expand ? MainAxisSize.max : MainAxisSize.min,
                    mainAxisAlignment: MainAxisAlignment.center,
                    children: [Flexible(child: widget.child)],
                  ),
                ),
              ),
            ),
          ),
        ),
      ),
    );
  }
}
