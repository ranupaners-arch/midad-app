import 'package:material_ui/material_ui.dart';

import '../theme/theme.dart';
import 'app_shell.dart';
import 'companion.dart';
import 'midad_icon.dart';
import 'page.dart';
import 'progress_bar.dart';
import 'tour.dart';

/// Tajuk pelajaran dan ulangan: tombol tutup (progres tersimpan), bilah kemajuan, posisi soal, dan tombol terjemahan.
class LessonHeader extends StatelessWidget {
  const LessonHeader({
    super.key,
    required this.position,
    required this.total,
    required this.onClose,
    required this.translationLocked,
    this.closeLabel = 'حِفْظُ الدَّرْسِ وَالْعَوْدَةُ',
    this.progressLabel = 'تَقَدُّمُ الدَّرْسِ',
    this.companion = false,
  });

  /// Indeks soal saat ini (mulai 0).
  final int position;
  final int total;
  final VoidCallback onClose;
  final bool translationLocked;
  final String closeLabel;
  final String progressLabel;

  /// Teman belajar kecil yang bereaksi terhadap jawaban (setara `.lesson-companion` di web).
  final bool companion;

  @override
  Widget build(BuildContext context) {
    final t = context.tokens;
    return Row(children: [
      Semantics(
        label: closeLabel,
        button: true,
        excludeSemantics: true,
        child: TourTarget('lesson-exit', child: IconButton(onPressed: onClose, icon: MidadIcon('cross', color: t.inkMuted))),
      ),
      const SizedBox(width: Space.s2),
      Expanded(child: ProgressBar(value: total == 0 ? 0 : position / total * 100, height: 12, label: progressLabel)),
      const SizedBox(width: Space.s3),
      TourTarget('lesson-count', child: NumberText('${position + 1}/$total', color: t.inkMuted, style: MidadType.trSm)),
      if (companion) ...[const SizedBox(width: Space.s2), const Companion(size: 44)],
      const SizedBox(width: Space.s3),
      TranslationToggle(locked: translationLocked),
    ]);
  }
}
