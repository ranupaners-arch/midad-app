import 'package:go_router/go_router.dart';
import 'package:material_ui/material_ui.dart';

import 'data/profile_store.dart';
import 'domain/content.dart';
import 'domain/localized.dart';
import 'domain/progress.dart';
import 'screens/journey_screen.dart';
import 'screens/lesson_screen.dart';
import 'screens/placeholder_screen.dart';
import 'screens/profile_screen.dart';
import 'screens/review_screen.dart';
import 'screens/summary_screen.dart';
import 'screens/unit_screen.dart';
import 'screens/vocabulary_screen.dart';
import 'screens/wardrobe_screen.dart';
import 'screens/welcome_screen.dart';
import 'ui/app_shell.dart';

/// Rute aplikasi, dengan path yang sama seperti `Routes` di app/src/App.tsx.
///
/// Semua halaman bersarang di bawah `/`, jadi tombol kembali Android selalu menuju Perjalanan lebih dulu
/// sebelum keluar dari aplikasi. Peta tampil penuh tanpa bilah atas dan bawah, seperti di web.
GoRouter buildRouter(ProfileStore store) {
  Widget soon(String ar, String id, String en) => PlaceholderScreen(title: l(ar, id, en));
  final content = store.content;

  Unit? unitOf(GoRouterState state) {
    final id = int.tryParse(state.pathParameters['unitId'] ?? '');
    return id == null ? null : content.unit(id);
  }

  return GoRouter(
    onException: (context, state, router) => router.go('/'),
    // Pengguna baru selalu ke sambutan; setelah onboarding, sambutan tidak bisa dibuka lagi (setara App.tsx).
    refreshListenable: store,
    redirect: (context, state) {
      final welcome = state.uri.path == '/welcome';
      if (!store.profile.onboarded) return welcome ? null : '/welcome';
      return welcome ? '/' : null;
    },
    // Profil berubah (mis. wahdah terbuka) tidak memicu redirect ulang; pemeriksaan cukup saat halaman dibuka.
    routes: [
      ShellRoute(
        builder: (context, state, child) => AppShell(location: state.uri.path, child: child),
        routes: [
          GoRoute(
            path: '/',
            builder: (context, state) => const JourneyScreen(),
            routes: [
              GoRoute(
                path: 'unit/:unitId',
                // Wahdah yang tidak ada atau belum terbuka dialihkan ke Perjalanan (setara Unit.tsx).
                redirect: (context, state) {
                  final unit = unitOf(state);
                  return unit == null || !content.isUnitUnlocked(store.profile, unit.id) ? '/' : null;
                },
                builder: (context, state) => UnitScreen(unit: unitOf(state)!),
                routes: [
                  GoRoute(path: 'words', builder: (context, state) => VocabularyScreen(unit: unitOf(state)!)),
                  GoRoute(
                    path: 'lesson/:activityId',
                    redirect: (context, state) {
                      final unit = unitOf(state), id = state.pathParameters['activityId'] ?? '';
                      if (unit == null) return '/';
                      return unit.activity(id) == null || !content.isActivityUnlocked(store.profile, unit, id) ? '/unit/${unit.id}' : null;
                    },
                    builder: (context, state) {
                      final unit = unitOf(state)!;
                      return LessonScreen(unit: unit, activity: unit.activity(state.pathParameters['activityId']!)!);
                    },
                  ),
                ],
              ),
              GoRoute(path: 'wardrobe', builder: (context, state) => const WardrobeScreen()),
              GoRoute(path: 'profile', builder: (context, state) => const ProfileScreen()),
              GoRoute(path: 'review', builder: (context, state) => const ReviewScreen()),
              GoRoute(
                path: 'summary',
                // Ringkasan hanya setelah semua wahdah lulus (setara Summary.tsx).
                redirect: (context, state) => content.allUnitsRewarded(store.profile) ? null : '/',
                builder: (context, state) => const SummaryScreen(),
              ),
            ],
          ),
        ],
      ),
      GoRoute(path: '/welcome', builder: (context, state) => const WelcomeScreen()),
      GoRoute(path: '/map', builder: (context, state) => Scaffold(body: SafeArea(child: soon('الْخَرِيطَةُ', 'Peta', 'Map')))),
    ],
  );
}
