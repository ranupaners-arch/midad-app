import 'dart:convert';

import 'package:material_ui/material_ui.dart';
import 'package:shared_preferences/shared_preferences.dart';

import '../domain/content.dart';
import '../domain/profile.dart';

/// Penyimpanan profil di perangkat, setara `ProfileProvider` di app/src/store.tsx.
/// Profil disimpan sebagai JSON dengan kunci yang sama dengan versi web (`midad.profile.v1`).
class ProfileStore extends ChangeNotifier {
  ProfileStore._(this.content, this._prefs, this._profile, this.storageError);

  /// Materi yang dipakai untuk memeriksa profil dan menjalankan aturan progres.
  final Content content;
  final SharedPreferencesAsync? _prefs;
  Profile _profile;

  /// Penyimpanan tidak tersedia atau datanya tidak terbaca: progres baru hanya bertahan selama aplikasi terbuka.
  bool storageError;

  Profile get profile => _profile;

  static Future<ProfileStore> load(Content content) async {
    try {
      final prefs = SharedPreferencesAsync();
      final raw = await prefs.getString(Profile.storageKey);
      final profile = raw == null ? fresh(content) : Profile.fromJson(jsonDecode(raw), content);
      return ProfileStore._(content, prefs, profile, false);
    } catch (_) {
      return ProfileStore._(content, null, fresh(content), true);
    }
  }

  /// Profil baru dengan maskot bawaan (Hudhud), setara `newProfile` di app/src/store.tsx.
  static Profile fresh(Content content) => Profile.create(null, content.mascot.defaults('hudhud').toJson());

  /// Ubah profil lalu simpan, seperti `update(p => ...)` di versi web.
  Future<void> update(Profile Function(Profile p) change) async {
    _profile = change(_profile);
    notifyListeners();
    if (_prefs == null || storageError) return;
    try {
      await _prefs.setString(Profile.storageKey, jsonEncode(_profile.toJson()));
    } catch (_) {
      storageError = true;
      notifyListeners();
    }
  }
}

/// Menyediakan [ProfileStore] ke seluruh pohon widget; dibaca dengan `ProfileScope.of(context)`.
class ProfileScope extends InheritedNotifier<ProfileStore> {
  const ProfileScope({super.key, required ProfileStore store, required super.child}) : super(notifier: store);

  static ProfileStore of(BuildContext context) => context.dependOnInheritedWidgetOfExactType<ProfileScope>()!.notifier!;
}
