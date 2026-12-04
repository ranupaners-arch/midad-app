/// Bahasa terjemahan yang didukung, sama dengan versi web (`Language` di app/src/domain/types.ts).
enum Language {
  id,
  en;

  static Language parse(Object? value) => value == 'en' ? Language.en : Language.id;
}

/// Teks Arab beserta terjemahan Indonesia dan Inggris (`Localized` di versi web).
class Localized {
  const Localized(this.ar, this.id, this.en);

  final String ar;
  final String id;
  final String en;

  String tr(Language language) => language == Language.en ? en : id;

  /// Bentuk `Localized` versi web: `{ "ar": "...", "id": "...", "en": "..." }`. Terjemahan pola kalimat tidak punya `ar`.
  factory Localized.fromJson(Object? json) {
    final m = (json as Map).cast<String, dynamic>();
    return Localized(m['ar'] as String? ?? '', m['id'] as String? ?? '', m['en'] as String? ?? '');
  }

  /// Bentuk materi Shaharil: `{ "ar": "...", "tr": { "id": "...", "en": "..." } }`.
  factory Localized.fromContent(Map<String, dynamic> json) {
    final tr = (json['tr'] as Map?)?.cast<String, dynamic>() ?? const {};
    return Localized(json['ar'] as String? ?? '', tr['id'] as String? ?? '', tr['en'] as String? ?? '');
  }
}

/// Singkatan seperti `l(ar, id, en)` di versi web.
Localized l(String ar, String id, String en) => Localized(ar, id, en);
