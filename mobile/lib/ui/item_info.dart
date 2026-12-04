import 'package:material_ui/material_ui.dart';

import '../data/profile_store.dart';
import '../domain/progress.dart';
import '../theme/theme.dart';
import 'bilingual.dart';
import 'companion.dart';
import 'midad_icon.dart';
import 'page.dart';

/// Lembar penjelasan item statistik (setara ItemInfo.tsx): nilai saat ini, kegunaan, dan cara mendapatkannya.
/// [item]: `xp`, `dates`, `streak`, `hint`, atau `mastery`.
Future<void> showItemInfo(BuildContext context, String item) {
  final store = ProfileScope.of(context), content = store.content, text = content.texts.items[item];
  if (text == null) return Future.value();
  return showDialog<void>(
    context: context,
    builder: (dialogContext) {
      final t = dialogContext.tokens, p = ProfileScope.of(dialogContext).profile;
      final mastered = p.mastery.values.where((n) => n >= 3).length, total = content.units.fold(0, (n, u) => n + u.words.length);
      final value = switch (item) {
        'xp' => '${p.xp}',
        'dates' => '${p.dates}',
        'streak' => '${streak(p)}',
        'hint' => '${availableHints(p)}',
        _ => '$mastered / $total',
      };
      Widget box(Widget child) => Container(
            width: double.infinity,
            padding: const EdgeInsets.symmetric(horizontal: Space.s4, vertical: Space.s3),
            decoration: BoxDecoration(color: t.surface100, border: Border.all(color: t.line), borderRadius: BorderRadius.circular(Radii.md)),
            child: child,
          );
      return Dialog(
        backgroundColor: t.surface000,
        insetPadding: const EdgeInsets.all(Space.s4),
        shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(Radii.xl), side: BorderSide(color: t.line, width: 2)),
        child: ConstrainedBox(
          constraints: const BoxConstraints(maxWidth: Sizes.screenMax),
          child: SingleChildScrollView(
            padding: const EdgeInsets.all(Space.s6),
            child: Column(mainAxisSize: MainAxisSize.min, crossAxisAlignment: CrossAxisAlignment.stretch, children: [
              Row(crossAxisAlignment: CrossAxisAlignment.start, children: [
                Expanded(child: Bilingual(text.name, style: MidadType.titleMd.style(color: t.ink))),
                Semantics(
                  label: 'إِغْلَاقٌ',
                  button: true,
                  excludeSemantics: true,
                  child: IconButton(onPressed: () => Navigator.of(dialogContext).pop(), icon: MidadIcon('cross', color: t.inkMuted)),
                ),
              ]),
              const SizedBox(height: Space.s4),
              Row(children: [
                MidadIcon(itemIcons[item]!, size: 44),
                const SizedBox(width: Space.s3),
                NumberText(value, color: t.ink, style: MidadType.numLg),
              ]),
              const SizedBox(height: Space.s3),
              box(Bilingual(text.use, style: MidadType.body.style(color: t.ink).copyWith(height: 1.9))),
              const SizedBox(height: Space.s3),
              box(Bilingual(text.get, style: MidadType.body.style(color: t.ink).copyWith(height: 1.9))),
            ]),
          ),
        ),
      );
    },
  );
}
