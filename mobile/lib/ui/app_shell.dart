import 'package:go_router/go_router.dart';
import 'package:material_ui/material_ui.dart';

import '../data/profile_store.dart';
import '../domain/content.dart';
import '../domain/localized.dart';
import '../domain/profile.dart';
import '../domain/progress.dart';
import '../theme/theme.dart';
import 'bilingual.dart';
import 'button.dart';
import 'item_info.dart';
import 'logo.dart';
import 'midad_icon.dart';
import 'ui_text.dart';
import 'tour.dart';

/// Kerangka aplikasi di HP, setara tata letak `App.tsx` pada layar sempit:
/// bilah atas (logo, statistik, tombol terjemahan), isi halaman, dan bilah navigasi bawah.
/// Selama pelajaran dan ulangan, bilah atas dan navigasi disembunyikan; halaman pelajaran memasang tombol terjemahan sendiri
/// di tajuknya (setara `.in-lesson .topbar` di web).
class AppShell extends StatelessWidget {
  const AppShell({super.key, required this.location, required this.child});

  /// Path rute saat ini, mis. `/unit/1/lesson/vocab-1`.
  final String location;
  final Widget child;

  static final _tabs = [
    (path: '/', icon: 'route', label: l('رِحْلَتِي', 'Perjalananku', 'My journey')),
    (path: '/wardrobe', icon: 'wardrobe', label: l('رَفِيقِي', 'Temanku', 'My companion')),
    (path: '/profile', icon: 'person', label: l('حِسَابِي', 'Akunku', 'My account')),
  ];

  @override
  Widget build(BuildContext context) {
    final store = ProfileScope.of(context), p = store.profile, t = context.tokens;
    final reviewing = location == '/review';
    final inLesson = location.contains('/lesson/') || (reviewing && p.reviewSession != null);
    return Scaffold(
      body: SafeArea(
        bottom: false,
        child: Column(
          children: [
            if (!inLesson) _TopBar(translationLocked: _translationLocked(store.content, p, reviewing, inLesson)),
            if (store.storageError)
              Container(
                width: double.infinity,
                // Dengan teks besar, spanduk tidak menutupi halaman: paling tinggi 40% layar dan bisa digulir.
                constraints: BoxConstraints(maxHeight: MediaQuery.sizeOf(context).height * .4),
                color: t.dangerSoft,
                padding: const EdgeInsets.symmetric(horizontal: Space.s4, vertical: Space.s2),
                // Galat penyimpanan disertai jalan keluarnya: simpan cadangan dari halaman Akun.
                child: SingleChildScrollView(child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
                  Bilingual(
                      l('تَعَذَّرَ حِفْظُ التَّقَدُّمِ عَلَى هَذَا الْجِهَازِ. سَيَضِيعُ التَّقَدُّمُ الْجَدِيدُ عِنْدَ إِغْلَاقِ الصَّفْحَةِ.',
                          'Penyimpanan tidak tersedia atau datanya tidak terbaca. Progres baru hanya bertahan selama aplikasi terbuka. Simpan cadangan agar progres tidak hilang.',
                          'Storage is unavailable or unreadable. New progress lasts only while the app is open. Save a backup so your progress is not lost.'),
                      force: true,
                      style: TextStyle(color: t.dangerInk),
                    ),
                  const SizedBox(height: Space.s2),
                  MidadButton(variant: ButtonVariant.secondary, onPressed: () => context.go('/profile'), child: const UiText('حِفْظُ نُسْخَةٍ', force: true)),
                ])),
              ),
            Expanded(child: child),
          ],
        ),
      ),
      bottomNavigationBar: inLesson ? null : _BottomNav(location: location),
    );
  }

  /// Terjemahan dikunci pada kuis dan soal yang menguji arti (setara `translationLocked` di App.tsx).
  static bool _translationLocked(Content content, Profile p, bool reviewing, bool inLesson) {
    if (reviewing) {
      final r = p.reviewSession;
      return r != null && r.cursor < r.questionIds.length && (content.source(r.questionIds[r.cursor], p.language)?.question.meaningTest ?? false);
    }
    final s = p.session;
    if (!inLesson || s == null) return false;
    final unit = content.unit(s.unitId), activity = unit?.activity(s.activityId);
    if (unit == null || activity == null) return false;
    if (activity.kind == ActivityKind.quiz) return true;
    final bank = content.questions(unit, activity, p.language);
    return s.cursor < bank.length && bank[s.cursor].meaningTest;
  }
}

class _TopBar extends StatelessWidget {
  const _TopBar({required this.translationLocked});
  final bool translationLocked;

  @override
  Widget build(BuildContext context) {
    final store = ProfileScope.of(context), p = store.profile, t = context.tokens;
    return Container(
      constraints: const BoxConstraints(minHeight: 74),
      padding: const EdgeInsets.symmetric(horizontal: Space.s5, vertical: Space.s3),
      decoration: BoxDecoration(color: t.surface000, border: Border(bottom: BorderSide(color: t.line))),
      // Di layar sempit (atau teks besar) logo disembunyikan, karena tab Perjalanan sudah menuju beranda;
      // statistik mengecil agar tombol terjemahan tidak pernah terdorong keluar layar.
      child: LayoutBuilder(
        builder: (context, box) => Row(
          children: [
            if (box.maxWidth >= 320) ...[
              Semantics(
                label: 'مِدَاد',
                button: true,
                onTap: () => context.go('/'),
                excludeSemantics: true,
                child: InkWell(
                  borderRadius: BorderRadius.circular(Radii.sm),
                  onTap: () => context.go('/'),
                  child: const SizedBox(width: 52, height: 44, child: Center(child: HudhudMark())),
                ),
              ),
              const SizedBox(width: Space.s3),
            ],
            Expanded(
              child: FittedBox(
                fit: BoxFit.scaleDown,
                alignment: AlignmentDirectional.centerStart,
                child: TourTarget('stats', child: Row(mainAxisSize: MainAxisSize.min, children: [
                  _Stat(icon: 'lantern', item: 'streak', value: streak(p), color: t.lanternInk, label: 'سِلْسِلَةٌ'),
                  const SizedBox(width: Space.s3),
                  _Stat(icon: 'dates', item: 'dates', value: p.dates, color: t.date, label: 'تَمْرٌ'),
                  const SizedBox(width: Space.s3),
                  _Stat(icon: 'star', item: 'xp', value: p.xp, color: t.ink, label: 'نِقَاطُ الْخِبْرَةِ'),
                ])),
              ),
            ),
            const SizedBox(width: Space.s3),
            TourTarget('translation', child: TranslationToggle(locked: translationLocked)),
          ],
        ),
      ),
    );
  }
}

/// Statistik di bilah atas: ikon dan angka. Diketuk untuk membuka penjelasan item.
class _Stat extends StatelessWidget {
  const _Stat({required this.icon, required this.item, required this.value, required this.color, required this.label});
  final String icon;
  final String item;
  final int value;
  final Color color;
  final String label;

  @override
  Widget build(BuildContext context) {
    return Semantics(
      label: '$label: $value',
      button: true,
      onTap: () => showItemInfo(context, item),
      excludeSemantics: true,
      child: InkWell(
        borderRadius: BorderRadius.circular(Radii.md),
        onTap: () => showItemInfo(context, item),
        child: ConstrainedBox(
          constraints: const BoxConstraints(minHeight: 44, minWidth: 44),
          child: Row(
            mainAxisSize: MainAxisSize.min,
            children: [
              MidadIcon(icon, size: 24),
              const SizedBox(width: Space.s1),
              Text('$value', textDirection: TextDirection.ltr, style: midadText(family: Fonts.latin, size: 14, height: 1.5, weight: 800, color: color)),
            ],
          ),
        ),
      ),
    );
  }
}

/// Tombol تَرْجَمَة: menyalakan atau mematikan terjemahan di seluruh aplikasi.
/// [locked]: terjemahan dikunci pada kuis dan soal yang menguji arti.
class TranslationToggle extends StatelessWidget {
  const TranslationToggle({super.key, required this.locked});
  final bool locked;

  @override
  Widget build(BuildContext context) {
    final store = ProfileScope.of(context), on = store.profile.translation, t = context.tokens;
    return Semantics(
      label: locked ? 'التَّرْجَمَةُ مُقْفَلَةٌ فِي هَذَا السُّؤَالِ' : 'تَرْجَمَة',
      button: true,
      toggled: on,
      enabled: !locked,
      onTap: locked ? null : () => store.update((p) => p.copyWith(translation: !p.translation)),
      excludeSemantics: true,
      child: Opacity(
        opacity: locked ? .5 : 1,
        child: Material(
          color: on ? t.brandSoft : Colors.transparent,
          shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(Radii.md), side: BorderSide(color: on ? t.brand : t.line, width: 1.5)),
          child: InkWell(
            borderRadius: BorderRadius.circular(Radii.md),
            onTap: locked ? null : () => store.update((p) => p.copyWith(translation: !p.translation)),
            child: SizedBox(width: 44, height: 44, child: Center(child: MidadIcon('translate', color: on ? t.brandInk : t.inkMuted))),
          ),
        ),
      ),
    );
  }
}

class _BottomNav extends StatelessWidget {
  const _BottomNav({required this.location});
  final String location;

  @override
  Widget build(BuildContext context) {
    final t = context.tokens;
    return Container(
      decoration: BoxDecoration(color: t.surface100, border: Border(top: BorderSide(color: t.line, width: 2))),
      padding: const EdgeInsets.fromLTRB(Space.s4, 10, Space.s4, 10),
      child: SafeArea(
        top: false,
        child: Row(
          mainAxisAlignment: MainAxisAlignment.spaceAround,
          children: [
            // Tab sama lebar; label mengecil bila teks diperbesar, sehingga tiga tab selalu muat di 320 px.
            for (final (i, tab) in AppShell._tabs.indexed) ...[
              if (i > 0) const SizedBox(width: Space.s2),
              Expanded(
                child: TourTarget(
                  tab.path == '/' ? 'nav-journey' : 'nav${tab.path.replaceFirst('/', '-')}',
                  child: _NavItem(icon: tab.icon, label: tab.label, path: tab.path, active: tab.path == '/' ? !_isOtherTab(location) : location.startsWith(tab.path)),
                ),
              ),
            ],
          ],
        ),
      ),
    );
  }

  /// Halaman selain Teman belajar dan Akun (wahdah, pelajaran, ulangan) termasuk tab Perjalanan.
  static bool _isOtherTab(String location) => location.startsWith('/wardrobe') || location.startsWith('/profile');
}

class _NavItem extends StatelessWidget {
  const _NavItem({required this.icon, required this.label, required this.path, required this.active});
  final String icon;
  final Localized label;
  final String path;
  final bool active;

  @override
  Widget build(BuildContext context) {
    final t = context.tokens, color = active ? t.brandInk : t.inkMuted;
    return Semantics(
      selected: active,
      button: true,
      child: Material(
        color: active ? t.brandSoft : Colors.transparent,
        borderRadius: BorderRadius.circular(12),
        child: InkWell(
          borderRadius: BorderRadius.circular(12),
          onTap: () => context.go(path),
          child: ConstrainedBox(
            constraints: const BoxConstraints(minHeight: 52),
            child: Padding(
              padding: const EdgeInsets.symmetric(horizontal: Space.s3, vertical: 2),
              child: Column(
                mainAxisSize: MainAxisSize.min,
                children: [
                  MidadIcon(icon, size: 32, width: 44, color: color),
                  const SizedBox(height: 1),
                  FittedBox(
                    fit: BoxFit.scaleDown,
                    child: Bilingual(
                    label,
                    align: TextAlign.center,
                    style: midadText(size: 13, height: 1.4, weight: 700, color: color),
                    translationStyle: MidadType.trSm.style(color: color, size: 12).copyWith(height: 1.2),
                  ),
                  ),
                ],
              ),
            ),
          ),
        ),
      ),
    );
  }
}
