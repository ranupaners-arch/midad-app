import 'package:material_ui/material_ui.dart';

import 'data/profile_store.dart';
import 'domain/content.dart';
import 'domain/profile.dart';
import 'screens/home_screen.dart';
import 'theme/theme.dart';

Future<void> main() async {
  WidgetsFlutterBinding.ensureInitialized();
  final content = await Content.load();
  runApp(MidadApp(store: await ProfileStore.load(content)));
}

class MidadApp extends StatelessWidget {
  const MidadApp({super.key, required this.store});

  final ProfileStore store;

  @override
  Widget build(BuildContext context) {
    return ProfileScope(
      store: store,
      child: ListenableBuilder(
        listenable: store,
        builder: (context, _) => MaterialApp(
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
          home: const HomeScreen(),
        ),
      ),
    );
  }
}
