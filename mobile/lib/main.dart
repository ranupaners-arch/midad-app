import 'package:go_router/go_router.dart';
import 'package:material_ui/material_ui.dart';

import 'app_router.dart';
import 'data/profile_store.dart';
import 'domain/content.dart';
import 'domain/profile.dart';
import 'theme/theme.dart';

Future<void> main() async {
  WidgetsFlutterBinding.ensureInitialized();
  final content = await Content.load();
  runApp(MidadApp(store: await ProfileStore.load(content)));
}

class MidadApp extends StatefulWidget {
  const MidadApp({super.key, required this.store});

  final ProfileStore store;

  @override
  State<MidadApp> createState() => _MidadAppState();
}

class _MidadAppState extends State<MidadApp> {
  // Router dibuat sekali; perubahan profil hanya membangun ulang tema, bukan riwayat halaman.
  late final GoRouter _router = buildRouter(widget.store);

  @override
  void dispose() {
    _router.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    final store = widget.store;
    return ProfileScope(
      store: store,
      child: ListenableBuilder(
        listenable: store,
        builder: (context, _) => MaterialApp.router(
          title: 'مِدَاد',
          debugShowCheckedModeBanner: false,
          // Antarmuka berbahasa Arab (kanan ke kiri), seperti versi web; terjemahan tampil di bawah teks.
          locale: const Locale('ar'),
          supportedLocales: const [Locale('ar')],
          localizationsDelegates: GlobalMaterialLocalizations.delegates,
          theme: buildMidadTheme(Brightness.light),
          darkTheme: buildMidadTheme(Brightness.dark),
          themeMode: switch (store.profile.theme) {
            ThemePreference.light => ThemeMode.light,
            ThemePreference.dark => ThemeMode.dark,
            ThemePreference.system => ThemeMode.system,
          },
          routerConfig: _router,
        ),
      ),
    );
  }
}
