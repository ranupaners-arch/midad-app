import 'package:material_ui/material_ui.dart';

import '../domain/localized.dart';
import '../theme/theme.dart';
import 'bilingual.dart';
import 'midad_icon.dart';

/// Satu grup pengaturan: judul kecil di atas, lalu kartu berisi baris-baris dengan pemisah tipis (setara `SettingsGroup` di Profile.tsx).
class SettingsGroup extends StatelessWidget {
  const SettingsGroup({super.key, required this.title, required this.children, this.danger = false});

  final Localized title;
  final List<Widget> children;
  final bool danger;

  @override
  Widget build(BuildContext context) {
    final t = context.tokens;
    return Padding(
      padding: const EdgeInsets.only(top: Space.s6),
      child: Column(crossAxisAlignment: CrossAxisAlignment.stretch, children: [
        Padding(
          padding: const EdgeInsets.only(bottom: Space.s2, right: Space.s1, left: Space.s1),
          child: Bilingual(title, style: MidadType.label.style(color: danger ? t.dangerInk : t.inkMuted, size: 15), translationStyle: MidadType.trSm.style(size: 12)),
        ),
        Container(
          clipBehavior: Clip.antiAlias,
          decoration: BoxDecoration(
            color: t.surface100,
            border: Border.all(color: danger ? t.dangerSoft : t.line, width: 2),
            borderRadius: BorderRadius.circular(Radii.lg),
          ),
          child: Column(crossAxisAlignment: CrossAxisAlignment.stretch, children: [
            for (final (i, child) in children.indexed) ...[if (i > 0) Divider(height: 1, color: t.line), child],
          ]),
        ),
      ]),
    );
  }
}

/// Satu baris pengaturan: ikon, judul dan keterangan, lalu isi di ujung (sakelar, nilai, atau panah).
class SettingsRow extends StatelessWidget {
  const SettingsRow({super.key, this.icon, required this.title, this.status, this.trailing, this.below, this.onTap, this.danger = false});

  final String? icon;
  final Widget title;
  final Widget? status;
  final Widget? trailing;

  /// Isi di bawah judul selebar baris, mis. pilihan bersegmen atau tombol.
  final Widget? below;

  /// Baris yang dapat diketuk tampil dengan panah di ujung.
  final VoidCallback? onTap;
  final bool danger;

  @override
  Widget build(BuildContext context) {
    final t = context.tokens, ink = danger ? t.dangerInk : t.ink;
    final row = Padding(
      padding: const EdgeInsets.symmetric(horizontal: Space.s4, vertical: Space.s3),
      child: Column(crossAxisAlignment: CrossAxisAlignment.stretch, children: [
        Row(children: [
          if (icon != null) ...[MidadIcon(icon!, size: 24, color: danger ? t.dangerInk : t.brandInk), const SizedBox(width: Space.s3)],
          Expanded(
            child: DefaultTextStyle.merge(
              style: MidadType.label.style(color: ink),
              child: TranslationStyle(
                style: MidadType.trSm.style(),
                child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
                  title,
                  if (status != null) DefaultTextStyle.merge(style: MidadType.caption.style(color: t.inkMuted), child: status!),
                ]),
              ),
            ),
          ),
          if (trailing != null) ...[const SizedBox(width: Space.s3), trailing!],
          if (onTap != null && trailing == null) ...[const SizedBox(width: Space.s2), Transform.flip(flipX: true, child: MidadIcon('back', size: 18, color: t.inkSubtle))],
        ]),
        if (below != null) ...[const SizedBox(height: Space.s3), below!],
      ]),
    );
    return ConstrainedBox(
      constraints: const BoxConstraints(minHeight: Sizes.touchMin + Space.s4),
      child: onTap == null ? row : InkWell(onTap: onTap, child: row),
    );
  }
}

/// Pilihan bersegmen (setara `.segmented`): satu nilai dari beberapa pilihan.
class Segmented<T> extends StatelessWidget {
  const Segmented({super.key, required this.options, required this.value, required this.onChanged});

  final List<(T, Widget)> options;
  final T value;
  final ValueChanged<T> onChanged;

  @override
  Widget build(BuildContext context) {
    final t = context.tokens;
    return Container(
      padding: const EdgeInsets.all(3),
      decoration: BoxDecoration(color: t.surface200, borderRadius: BorderRadius.circular(Radii.md)),
      child: Row(children: [
        for (final (option, label) in options)
          Expanded(
            child: Semantics(
              inMutuallyExclusiveGroup: true,
              checked: option == value,
              child: Material(
                color: option == value ? t.surface000 : Colors.transparent,
                borderRadius: BorderRadius.circular(Radii.sm),
                child: InkWell(
                  borderRadius: BorderRadius.circular(Radii.sm),
                  onTap: () => onChanged(option),
                  child: ConstrainedBox(
                    constraints: const BoxConstraints(minHeight: 44),
                    child: Center(
                      child: DefaultTextStyle.merge(
                        style: MidadType.label.style(color: option == value ? t.brandInk : t.inkMuted, size: 15),
                        textAlign: TextAlign.center,
                        child: TranslationStyle(style: MidadType.trSm.style(size: 11), child: label),
                      ),
                    ),
                  ),
                ),
              ),
            ),
          ),
      ]),
    );
  }
}

/// Sakelar Midad dengan warna token.
class MidadSwitch extends StatelessWidget {
  const MidadSwitch({super.key, required this.value, required this.onChanged});
  final bool value;
  final ValueChanged<bool> onChanged;

  @override
  Widget build(BuildContext context) {
    final t = context.tokens;
    return Switch(
      value: value,
      onChanged: onChanged,
      activeThumbColor: t.onBrand,
      activeTrackColor: t.brand,
      inactiveThumbColor: t.inkMuted,
      inactiveTrackColor: t.surface200,
    );
  }
}
