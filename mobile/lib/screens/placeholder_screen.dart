import 'package:material_ui/material_ui.dart';

import '../data/profile_store.dart';
import '../domain/localized.dart';
import '../domain/profile.dart';
import '../theme/theme.dart';
import '../ui/bilingual.dart';

/// SEMENTARA: pengganti halaman yang belum dipindah dari versi web. Setiap halaman diganti satu per satu sesuai rencana di README.
class PlaceholderScreen extends StatelessWidget {
  const PlaceholderScreen({super.key, required this.title, this.child});

  final Localized title;

  /// Isi sementara di bawah judul, mis. pengaturan bahasa sebelum halaman Akun dibuat.
  final Widget? child;

  @override
  Widget build(BuildContext context) {
    return Center(
      child: Padding(
        padding: const EdgeInsets.all(Space.s6),
        child: Column(
          mainAxisSize: MainAxisSize.min,
          children: [
            Bilingual(title, style: Theme.of(context).textTheme.headlineSmall, align: TextAlign.center, force: true),
            const SizedBox(height: Space.s2),
            Text('Belum dipindah dari versi web', textDirection: TextDirection.ltr, style: Theme.of(context).textTheme.bodySmall),
            if (child != null) ...[const SizedBox(height: Space.s6), child!],
          ],
        ),
      ),
    );
  }
}

/// SEMENTARA (sampai halaman Akun dibuat): bahasa terjemahan dan tema, untuk mencoba tampilan ID/EN dan gelap.
class TemporarySettings extends StatelessWidget {
  const TemporarySettings({super.key});

  @override
  Widget build(BuildContext context) {
    final store = ProfileScope.of(context), p = store.profile;
    return Column(
      children: [
        SegmentedButton<Language>(
          segments: const [ButtonSegment(value: Language.id, label: Text('ID')), ButtonSegment(value: Language.en, label: Text('EN'))],
          selected: {p.language},
          onSelectionChanged: (s) => store.update((p) => p.copyWith(language: s.first)),
        ),
        const SizedBox(height: Space.s3),
        SegmentedButton<ThemePreference>(
          segments: const [
            ButtonSegment(value: ThemePreference.system, label: Text('Sistem')),
            ButtonSegment(value: ThemePreference.light, label: Text('Terang')),
            ButtonSegment(value: ThemePreference.dark, label: Text('Gelap')),
          ],
          selected: {p.theme},
          onSelectionChanged: (s) => store.update((p) => p.copyWith(theme: s.first)),
        ),
      ],
    );
  }
}
