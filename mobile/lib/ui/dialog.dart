import 'package:material_ui/material_ui.dart';

import '../theme/theme.dart';
import 'midad_icon.dart';
import 'ui_text.dart';

/// Dialog Midad (setara `Dialog` di app/src/ui/Common.tsx): judul teks UI, tombol tutup, dan isi.
/// [builder] menerima fungsi `close` untuk tombol di dalam dialog.
Future<void> showMidadDialog(BuildContext context, {required String title, required List<Widget> Function(VoidCallback close) builder}) {
  return showDialog<void>(
    context: context,
    builder: (dialogContext) {
      final t = dialogContext.tokens;
      void close() => Navigator.of(dialogContext).pop();
      return Dialog(
        backgroundColor: t.surface000,
        insetPadding: const EdgeInsets.all(Space.s4),
        shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(Radii.xl), side: BorderSide(color: t.line, width: 2)),
        child: ConstrainedBox(
          constraints: const BoxConstraints(maxWidth: Sizes.screenMax),
          child: SingleChildScrollView(
            padding: const EdgeInsets.all(Space.s6),
            child: Column(
              mainAxisSize: MainAxisSize.min,
              crossAxisAlignment: CrossAxisAlignment.stretch,
              children: [
                Row(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Expanded(child: UiText(title, style: MidadType.titleMd.style(color: t.ink))),
                    const SizedBox(width: Space.s3),
                    Semantics(
                      label: 'إِغْلَاقٌ',
                      button: true,
                      excludeSemantics: true,
                      child: IconButton(onPressed: close, icon: MidadIcon('cross', color: t.inkMuted), constraints: const BoxConstraints.tightFor(width: Sizes.touchMin, height: Sizes.touchMin)),
                    ),
                  ],
                ),
                const SizedBox(height: Space.s4),
                ...builder(close),
              ],
            ),
          ),
        ),
      );
    },
  );
}
