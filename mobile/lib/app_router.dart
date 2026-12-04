import 'package:go_router/go_router.dart';
import 'package:material_ui/material_ui.dart';

import 'data/profile_store.dart';
import 'domain/localized.dart';
import 'screens/debug_unit_screen.dart';
import 'screens/home_screen.dart';
import 'screens/placeholder_screen.dart';
import 'ui/app_shell.dart';

/// Rute aplikasi, dengan path yang sama seperti `Routes` di app/src/App.tsx.
///
/// Semua halaman bersarang di bawah `/`, jadi tombol kembali Android selalu menuju Perjalanan lebih dulu
/// sebelum keluar dari aplikasi. Peta tampil penuh tanpa bilah atas dan bawah, seperti di web.
GoRouter buildRouter(ProfileStore store) {
  Widget soon(String ar, String id, String en) => PlaceholderScreen(title: l(ar, id, en));

  /// Wahdah yang tidak ada atau belum terbuka dialihkan ke Perjalanan.
  String? requireUnit(BuildContext context, GoRouterState state) {
    final id = int.tryParse(state.pathParameters['unitId'] ?? '');
    return id == null || store.content.unit(id) == null ? '/' : null;
  }

  return GoRouter(
    onException: (context, state, router) => router.go('/'),
    routes: [
      ShellRoute(
        builder: (context, state, child) => AppShell(location: state.uri.path, child: child),
        routes: [
          GoRoute(
            path: '/',
            builder: (context, state) => const HomeScreen(),
            routes: [
              GoRoute(
                path: 'unit/:unitId',
                redirect: requireUnit,
                builder: (context, state) => DebugUnitScreen(unit: store.content.unit(int.parse(state.pathParameters['unitId']!))!),
                routes: [
                  GoRoute(path: 'words', builder: (context, state) => soon('مُفْرَدَاتِي', 'Kosakataku', 'My vocabulary')),
                  GoRoute(path: 'lesson/:activityId', builder: (context, state) => soon('الدَّرْسُ', 'Pelajaran', 'Lesson')),
                ],
              ),
              GoRoute(path: 'wardrobe', builder: (context, state) => soon('رَفِيقِي', 'Teman belajarku', 'My companion')),
              GoRoute(path: 'profile', builder: (context, state) => soon('حِسَابِي', 'Profil dan pengaturan', 'Profile and settings')),
              GoRoute(path: 'review', builder: (context, state) => soon('الْمُرَاجَعَةُ', 'Pengulangan', 'Review')),
              GoRoute(path: 'summary', builder: (context, state) => soon('حَصِيلَةُ رِحْلَتِي', 'Ringkasan perjalanan', 'Journey summary')),
            ],
          ),
        ],
      ),
      GoRoute(path: '/map', builder: (context, state) => Scaffold(body: SafeArea(child: soon('الْخَرِيطَةُ', 'Peta', 'Map')))),
    ],
  );
}
