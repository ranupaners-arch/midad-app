import 'package:go_router/go_router.dart';
import 'package:material_ui/material_ui.dart';

import '../data/profile_store.dart';
import '../domain/content.dart';
import '../domain/progress.dart';
import '../theme/theme.dart';
import '../ui/bilingual.dart';
import '../ui/button.dart';
import '../ui/page.dart';

/// SEMENTARA (sampai halaman Pelajaran dibuat di langkah 5): daftar soal satu aktivitas dan tombol untuk
/// menyelesaikannya dengan semua jawaban benar lewat aturan domain, supaya buka-kunci, XP, mastery, peti, dan hadiah kuis bisa dicek.
class DebugLessonScreen extends StatelessWidget {
  const DebugLessonScreen({super.key, required this.unit, required this.activity});

  final Unit unit;
  final Activity activity;

  @override
  Widget build(BuildContext context) {
    final store = ProfileScope.of(context), content = store.content, t = context.tokens;
    final bank = content.questions(unit, activity, store.profile.language);
    final small = MidadType.trSm.style(color: t.inkMuted, size: 12);
    return MidadPage(children: [
      BackLink(label: 'رِحْلَتِي', onTap: () => context.go('/unit/${unit.id}')),
      Bilingual(activity.title, style: MidadType.titleMd.style(color: t.ink), force: true),
      Text('Halaman pelajaran sementara · ${activity.id} · ${bank.length} soal', textDirection: TextDirection.ltr, style: small),
      const SizedBox(height: Space.s4),
      MidadButton(expand: true, variant: ButtonVariant.success, onPressed: () => _finish(context), child: const Text('Selesaikan, semua benar ✓')),
      const SizedBox(height: Space.s4),
      for (final (i, q) in bank.indexed) ...[
        const Divider(),
        Text('${i + 1}. ${q.id} · ${q.kind.name}${q.meaningTest ? ' · arti' : ''}', textDirection: TextDirection.ltr, style: small),
        Text(q.prompt.ar),
        if (q.text != null) Text(q.text!.ar, style: MidadType.arSm.style(color: t.ink)),
        for (final c in q.choices)
          Text('${c.id == q.answer ? '✓' : '·'} ${c.text}', textDirection: c.lang == 'ar' ? TextDirection.rtl : TextDirection.ltr),
        if (q.words != null) Text(q.words!.join(' | ')),
      ],
    ]);
  }

  void _finish(BuildContext context) {
    final store = ProfileScope.of(context), content = store.content;
    UnitReward? reward;
    store.update((p) {
      var next = content.beginSession(p, unit.id, activity.id);
      final bank = content.questions(unit, activity, next.language);
      while (next.session != null && next.session!.cursor < bank.length) {
        next = content.advanceSession(content.answerQuestion(next, bank[next.session!.cursor], true));
      }
      final result = content.completeSession(next);
      reward = result.reward;
      return result.profile;
    });
    final r = reward;
    ScaffoldMessenger.of(context).showSnackBar(SnackBar(
      content: Text(
        r == null ? '${activity.id} selesai' : 'Kuis: nilai ${r.score}, ${r.stars} bintang, +${r.dates} kurma${r.skin != null ? ', skin ${r.skin}' : ''}',
        textDirection: TextDirection.ltr,
      ),
    ));
    context.go('/unit/${unit.id}');
  }
}
