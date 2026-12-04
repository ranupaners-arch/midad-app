import 'package:material_ui/material_ui.dart';

import '../domain/localized.dart';
import '../theme/theme.dart';
import '../ui/bilingual.dart';

/// SEMENTARA: pengganti halaman yang belum dipindah dari versi web. Setiap halaman diganti satu per satu sesuai rencana di README.
class PlaceholderScreen extends StatelessWidget {
  const PlaceholderScreen({super.key, required this.title});

  final Localized title;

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
          ],
        ),
      ),
    );
  }
}
