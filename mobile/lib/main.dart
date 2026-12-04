import 'package:material_ui/material_ui.dart';

import 'data/profile_store.dart';
import 'domain/content.dart';
import 'domain/profile.dart';
import 'screens/home_screen.dart';
import 'theme/theme.dart';

Future<void> main() async {
  WidgetsFlutterBinding.ensureInitialized();
  final results = await Future.wait([ProfileStore.load(), loadUnits()]);
  runApp(MidadApp(store: results[0] as ProfileStore, units: results[1] as List<Unit>));
}

class MidadApp extends StatelessWidget {
  const MidadApp({super.key, required this.store, required this.units});

  final ProfileStore store;
  final List<Unit> units;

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
          home: HomeScreen(units: units),
        ),
      ),
    );
  }
}
