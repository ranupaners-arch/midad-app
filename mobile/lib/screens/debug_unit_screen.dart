import 'package:material_ui/material_ui.dart';

import '../data/profile_store.dart';
import '../domain/content.dart';
import '../domain/progress.dart';
import '../theme/theme.dart';

/// SEMENTARA (pemeriksaan port domain, dihapus saat halaman Wahdah dibuat):
/// daftar aktivitas satu wahdah dengan status kunci, jumlah soal, dan tombol untuk menyelesaikan aktivitas
/// dengan semua jawaban benar, supaya aturan buka-kunci, XP, mastery, dan hadiah kuis bisa dicek di HP.
class DebugUnitScreen extends StatelessWidget {
  const DebugUnitScreen({super.key, required this.unit});

  final Unit unit;

  @override
  Widget build(BuildContext context) {
    final store = ProfileScope.of(context), p = store.profile, content = store.content;
    return Scaffold(
      appBar: AppBar(title: Text('Wahdah ${unit.id} · mastery ${content.masteryPct(p, unit)}%', textDirection: TextDirection.ltr)),
      body: ListView(
        padding: const EdgeInsets.all(Space.s4),
        children: [
          for (final a in unit.activities)
            Builder(builder: (context) {
              final unlocked = content.isActivityUnlocked(p, unit, a.id);
              final done = p.completedActivities.contains(activityKey(unit.id, a.id));
              final count = content.questions(unit, a, p.language).length;
              return ListTile(
                title: Text('${a.id} · ${a.title.ar}'),
                subtitle: Text('${done ? 'selesai' : unlocked ? 'terbuka' : 'terkunci'} · $count soal', textDirection: TextDirection.ltr),
                onTap: () => Navigator.of(context).push(MaterialPageRoute<void>(builder: (_) => _DebugQuestions(unit: unit, activity: a))),
                trailing: unlocked ? TextButton(onPressed: () => _finish(context, a), child: const Text('Selesaikan ✓')) : null,
              );
            }),
        ],
      ),
    );
  }

  /// Menjalankan alur pelajaran lewat aturan domain: buka sesi, jawab semua soal dengan benar, lalu tutup.
  void _finish(BuildContext context, Activity activity) {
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
      content: Text(r == null ? '${activity.id} selesai' : 'Kuis: nilai ${r.score}, ${r.stars} bintang, +${r.dates} kurma${r.skin != null ? ', skin ${r.skin}' : ''}',
          textDirection: TextDirection.ltr),
    ));
  }
}

class _DebugQuestions extends StatelessWidget {
  const _DebugQuestions({required this.unit, required this.activity});

  final Unit unit;
  final Activity activity;

  @override
  Widget build(BuildContext context) {
    final store = ProfileScope.of(context), content = store.content;
    final bank = content.questions(unit, activity, store.profile.language);
    final small = midadText(family: Fonts.latin, size: 12, height: 1.4, color: context.tokens.inkMuted);
    return Scaffold(
      appBar: AppBar(title: Text('${activity.id} · ${bank.length} soal', textDirection: TextDirection.ltr)),
      body: ListView.separated(
        padding: const EdgeInsets.all(Space.s4),
        itemCount: bank.length,
        separatorBuilder: (_, _) => const Divider(),
        itemBuilder: (context, i) {
          final q = bank[i];
          return Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Text('${i + 1}. ${q.id} · ${q.kind.name}${q.meaningTest ? ' · arti' : ''}', textDirection: TextDirection.ltr, style: small),
              Text(q.prompt.ar),
              if (q.text != null) Text(q.text!.ar),
              for (final c in q.choices)
                Text('${c.id == q.answer ? '✓' : '·'} ${c.text}', textDirection: c.lang == 'ar' ? TextDirection.rtl : TextDirection.ltr),
              if (q.words != null) Text(q.words!.join(' | ')),
            ],
          );
        },
      ),
    );
  }
}
