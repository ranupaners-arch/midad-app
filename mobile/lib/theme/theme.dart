import 'package:material_ui/material_ui.dart';

import 'tokens.g.dart';

export 'tokens.g.dart';

/// Warna Midad yang sedang aktif (terang/gelap), dapat dibaca lewat `context.tokens`.
class MidadPalette extends ThemeExtension<MidadPalette> {
  const MidadPalette(this.tokens);
  final MidadTokens tokens;

  @override
  MidadPalette copyWith({MidadTokens? tokens}) => MidadPalette(tokens ?? this.tokens);

  @override
  MidadPalette lerp(MidadPalette? other, double t) => t < .5 ? this : (other ?? this);
}

extension MidadThemeContext on BuildContext {
  MidadTokens get tokens => Theme.of(this).extension<MidadPalette>()!.tokens;
}

/// Keluarga font, sama dengan design system web (Readex Pro untuk UI Arab, Noto Naskh untuk teks pelajaran, Nunito untuk Latin).
abstract final class Fonts {
  static const arabicUi = 'ReadexPro';
  static const arabic = 'NotoNaskhArabic';
  static const latin = 'Nunito';
}

/// Gaya teks dengan font variabel: ketebalan diatur lewat sumbu `wght`, bukan hanya [FontWeight].
TextStyle midadText({String family = Fonts.arabicUi, double size = 16, double height = 1.75, int weight = 500, Color? color}) => TextStyle(
      fontFamily: family,
      fontSize: size,
      height: height,
      fontWeight: FontWeight.values[((weight ~/ 100) - 1).clamp(0, 8)],
      fontVariations: [FontVariation('wght', weight.toDouble())],
      color: color,
    );

/// Gaya teks dari skala tipografi design system, mis. `MidadType.titleMd.style(color: t.brandInk)`.
extension TypeStyleText on TypeStyle {
  TextStyle style({Color? color, int? weight, double? size}) =>
      midadText(family: family, size: size ?? this.size, height: lineHeight / (size ?? this.size), weight: weight ?? this.weight, color: color);
}

/// Angka di dalam teks Arab: diisolasi kiri-ke-kanan agar "3/10" tidak terbalik.
String ltrNumber(Object value) => '\u2066$value\u2069';

ThemeData buildMidadTheme(Brightness brightness) {
  final t = brightness == Brightness.dark ? MidadTokens.dark : MidadTokens.light;
  final scheme = ColorScheme(
    brightness: brightness,
    primary: t.brand,
    onPrimary: t.onBrand,
    primaryContainer: t.brandSoft,
    onPrimaryContainer: t.brandInk,
    secondary: t.gold,
    onSecondary: t.onGold,
    secondaryContainer: t.goldSoft,
    onSecondaryContainer: t.onGold,
    error: t.danger,
    onError: t.onDanger,
    errorContainer: t.dangerSoft,
    onErrorContainer: t.dangerInk,
    surface: t.surface000,
    onSurface: t.ink,
    onSurfaceVariant: t.inkMuted,
    surfaceContainerLowest: t.surface100,
    surfaceContainer: t.surface100,
    surfaceContainerHighest: t.surface200,
    outline: t.lineStrong,
    outlineVariant: t.line,
    scrim: t.scrim,
  );
  // Skala tipografi dari tokens.css (--fs-* / --lh-*), dalam px logis.
  final text = TextTheme(
    displaySmall: midadText(size: 40, height: 1.5, weight: 700, color: t.ink),
    headlineMedium: midadText(size: 28, height: 1.57, weight: 700, color: t.ink),
    headlineSmall: midadText(size: 24, height: 1.5, weight: 700, color: t.ink),
    titleLarge: midadText(size: 22, height: 1.64, weight: 700, color: t.ink),
    titleMedium: midadText(size: 17, height: 1.41, weight: 700, color: t.ink),
    bodyLarge: midadText(size: 18, height: 1.67, weight: 500, color: t.ink),
    bodyMedium: midadText(size: 16, height: 1.75, weight: 500, color: t.ink),
    bodySmall: midadText(size: 14, height: 1.57, weight: 600, color: t.inkMuted),
    labelLarge: midadText(size: 17, height: 1.41, weight: 700, color: t.ink),
  );
  return ThemeData(
    useMaterial3: true,
    colorScheme: scheme,
    scaffoldBackgroundColor: t.surface000,
    textTheme: text,
    fontFamily: Fonts.arabicUi,
    dividerTheme: DividerThemeData(color: t.line, thickness: 1, space: 1),
    extensions: [MidadPalette(t)],
  );
}
