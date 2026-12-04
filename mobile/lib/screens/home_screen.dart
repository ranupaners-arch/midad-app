import 'package:material_ui/material_ui.dart';

import '../data/profile_store.dart';
import '../domain/content.dart';
import '../domain/localized.dart';
import '../domain/progress.dart';
import '../theme/theme.dart';
import '../ui/bilingual.dart';
import 'debug_unit_screen.dart';

/// Halaman awal sementara untuk fondasi: menampilkan wahdah dari materi dan pengaturan dasar yang tersimpan.
/// Akan diganti halaman Perjalanan (رِحْلَتِي) pada tahap inti belajar.
class HomeScreen extends StatelessWidget {
  const HomeScreen({super.key});

  @override
  Widget build(BuildContext context) {
    final store = ProfileScope.of(context), profile = store.profile, t = context.tokens, content = store.content;
    return Scaffold(
      body: SafeArea(
        child: Center(
          child: ConstrainedBox(
            constraints: const BoxConstraints(maxWidth: Sizes.screenMax),
            child: ListView(
              padding: const EdgeInsets.all(Space.s5),
              children: [
                Bilingual(l('رِحْلَتِي', 'Perjalananku', 'My journey'), style: Theme.of(context).textTheme.headlineMedium),
                const SizedBox(height: Space.s2),
                // Sementara (pemeriksaan port domain): statistik profil dan jumlah ulangan.
                Text(
                  'XP ${profile.xp} · kurma ${profile.dates} · streak ${streak(profile)} · ulangan ${content.pendingReviews(profile).length}',
                  textDirection: TextDirection.ltr,
                  style: Theme.of(context).textTheme.bodySmall,
                ),
                const SizedBox(height: Space.s6),
                for (final unit in content.units) ...[
                  _UnitCard(unit: unit),
                  const SizedBox(height: Space.s4),
                ],
                const SizedBox(height: Space.s4),
                _Card(
                  child: Column(
                    children: [
                      SwitchListTile(
                        contentPadding: EdgeInsets.zero,
                        title: Bilingual(l('إِظْهَارُ التَّرْجَمَةِ', 'Tampilkan terjemahan', 'Show translation'), force: true),
                        value: profile.translation,
                        onChanged: (on) => store.update((p) => p.copyWith(translation: on)),
                      ),
                      const Divider(),
                      Padding(
                        padding: const EdgeInsets.symmetric(vertical: Space.s3),
                        child: Row(
                          children: [
                            Expanded(child: Bilingual(l('لُغَةُ التَّرْجَمَةِ', 'Bahasa terjemahan', 'Translation language'), force: true)),
                            SegmentedButton<Language>(
                              segments: const [
                                ButtonSegment(value: Language.id, label: Text('ID')),
                                ButtonSegment(value: Language.en, label: Text('EN')),
                              ],
                              selected: {profile.language},
                              onSelectionChanged: (s) => store.update((p) => p.copyWith(language: s.first)),
                            ),
                          ],
                        ),
                      ),
                    ],
                  ),
                ),
                if (store.storageError)
                  Padding(
                    padding: const EdgeInsets.only(top: Space.s4),
                    child: Bilingual(
                      l('تَعَذَّرَ حِفْظُ التَّقَدُّمِ عَلَى هَذَا الْجِهَازِ.', 'Penyimpanan tidak tersedia; progres baru hanya bertahan selama aplikasi terbuka.', 'Storage is unavailable; new progress lasts only while the app is open.'),
                      force: true,
                      style: TextStyle(color: t.dangerInk),
                    ),
                  ),
              ],
            ),
          ),
        ),
      ),
    );
  }
}

class _UnitCard extends StatelessWidget {
  const _UnitCard({required this.unit});
  final Unit unit;

  @override
  Widget build(BuildContext context) {
    final t = context.tokens, text = Theme.of(context).textTheme;
    final language = ProfileScope.of(context).profile.language;
    return GestureDetector(
      onTap: () => Navigator.of(context).push(MaterialPageRoute<void>(builder: (_) => DebugUnitScreen(unit: unit))),
      child: _Card(
      child: Row(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Container(
            width: 44,
            height: 44,
            alignment: Alignment.center,
            decoration: BoxDecoration(color: t.brandSoft, shape: BoxShape.circle),
            child: Text('${unit.id}', style: text.titleMedium?.copyWith(color: t.brandInk)),
          ),
          const SizedBox(width: Space.s4),
          Expanded(
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Bilingual(unit.title, style: text.titleLarge),
                const SizedBox(height: Space.s1),
                Text(unit.subtitle.tr(language), textDirection: TextDirection.ltr, style: midadText(family: Fonts.latin, size: 14, height: 1.5, color: t.inkMuted)),
                const SizedBox(height: Space.s2),
                Text('${unit.words.length} · ${unit.dialogue.length} · ${unit.readingContent?.lines.length ?? 0}', style: text.bodySmall),
              ],
            ),
          ),
        ],
      ),
      ),
    );
  }
}

/// Kartu Midad: latar putih, garis tipis, dan tepi 3D di bawah.
class _Card extends StatelessWidget {
  const _Card({required this.child});
  final Widget child;

  @override
  Widget build(BuildContext context) {
    final t = context.tokens;
    return DecoratedBox(
      decoration: BoxDecoration(
        color: t.surface100,
        borderRadius: BorderRadius.circular(Radii.lg),
        border: Border.all(color: t.line, width: 2),
        boxShadow: [t.edgeCard.shadow],
      ),
      child: Padding(padding: const EdgeInsets.all(Space.s4), child: child),
    );
  }
}
