#!/usr/bin/env node
// Menyiapkan aplikasi Flutter (mobile/) dari sumber bersama:
// 1. design-system/tokens.json -> mobile/lib/theme/tokens.g.dart (warna terang/gelap, jarak, radius, ukuran, tepi 3D).
// 2. Materi, teks antarmuka, audio, gambar, dan ikon -> mobile/assets/content/ (tidak di-commit).
// Pakai: node scripts/sync-mobile.mjs
import { copyFileSync, cpSync, existsSync, mkdirSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const mobile = join(root, 'mobile');
const tokens = JSON.parse(readFileSync(join(root, 'design-system/tokens.json'), 'utf8'));

const camel = (name) => name.replace(/-([a-z0-9])/g, (_, c) => c.toUpperCase());
const px = (value) => Number.parseFloat(String(value));
/** "#rrggbb" atau "rgba(r,g,b,a)" -> 0xAARRGGBB */
function dartColor(value) {
  const hex = /^#([0-9a-f]{6})$/i.exec(value);
  if (hex) return `Color(0xFF${hex[1].toUpperCase()})`;
  const rgba = /^rgba\((\d+),\s*(\d+),\s*(\d+),\s*([\d.]+)\)$/i.exec(value);
  if (rgba) {
    const [r, g, b] = rgba.slice(1, 4).map(Number), a = Math.round(Number(rgba[4]) * 255);
    return `Color(0x${[a, r, g, b].map((n) => n.toString(16).padStart(2, '0')).join('').toUpperCase()})`;
  }
  throw new Error(`Warna tidak dikenali: ${value}`);
}
/** "0 4px 0 0 #0b5a54" -> tinggi tepi dan warnanya (bayangan padat tanpa blur). */
function edge(value) {
  const m = /^0 (\d+)px 0 0 (#[0-9a-f]{6})$/i.exec(value);
  return m ? { height: Number(m[1]), color: dartColor(m[2]) } : null;
}

const colors = tokens.color.tokens;
const edges = tokens.shadow.tokens.map((t) => ({ name: t.name, light: edge(t.value.light), dark: edge(t.value.dark) })).filter((t) => t.light && t.dark);
const palette = (theme) => colors.map((t) => `    ${camel(t.name)}: ${dartColor(t.value[theme])},`).join('\n')
  + '\n' + edges.map((t) => `    ${camel(t.name)}: Edge3d(${t[theme].height}, ${t[theme].color}),`).join('\n');

// Skala tipografi: rem -> px logis (1rem = 16), keluarga font sesuai nama aset di pubspec.yaml. `num` menjadi `number` (nama tipe bawaan Dart).
const fontAssets = { 'arabic-ui': 'ReadexPro', arabic: 'NotoNaskhArabic', sans: 'Nunito' };
const rem = (value) => Number.parseFloat(value) * 16;
const typeStyles = tokens.type.groups.flatMap((group) => group.styles.map((style) =>
  `  /// ${group.name}: ${style.usage ?? style.name}\n  static const ${style.name === 'num' ? 'number' : camel(style.name)} = TypeStyle('${fontAssets[group.family]}', ${rem(style.fontSize)}, ${rem(style.lineHeight)}, ${style.fontWeight});`,
)).join('\n');

const dart = `// DIBUAT OTOMATIS dari design-system/tokens.json oleh scripts/sync-mobile.mjs. Jangan edit manual.
// ignore_for_file: constant_identifier_names
import 'package:flutter/painting.dart';

/// Tepi 3D Midad: bayangan padat ke bawah tanpa blur, seperti tombol fisik.
class Edge3d {
  const Edge3d(this.height, this.color);
  final double height;
  final Color color;
  BoxShadow get shadow => BoxShadow(color: color, offset: Offset(0, height));
}

/// Warna Midad untuk satu tema.
class MidadTokens {
  const MidadTokens({
${colors.map((t) => `    required this.${camel(t.name)},`).join('\n')}
${edges.map((t) => `    required this.${camel(t.name)},`).join('\n')}
  });

${colors.map((t) => `  /// ${t.usage ?? t.name}\n  final Color ${camel(t.name)};`).join('\n')}
${edges.map((t) => `  final Edge3d ${camel(t.name)};`).join('\n')}

  static const light = MidadTokens(
${palette('light')}
  );

  static const dark = MidadTokens(
${palette('dark')}
  );
}

/// Jarak (px logis).
abstract final class Space {
${tokens.spacing.tokens.map((t) => `  static const double ${camel(t.name.replace(/^space-/, 's'))} = ${px(t.value)};`).join('\n')}
}

/// Radius sudut (px logis).
abstract final class Radii {
${tokens.radius.tokens.map((t) => `  static const double ${camel(t.name.replace(/^radius-/, ''))} = ${px(t.value)};`).join('\n')}
}

/// Ukuran tetap komponen (px logis).
abstract final class Sizes {
${tokens.size.tokens.map((t) => `  static const double ${camel(t.name)} = ${px(t.value)};`).join('\n')}
}

/// Satu gaya dari skala tipografi: keluarga font, ukuran dan tinggi baris (px logis), serta ketebalan.
class TypeStyle {
  const TypeStyle(this.family, this.size, this.lineHeight, this.weight);
  final String family;
  final double size;
  final double lineHeight;
  final int weight;

  /// Tinggi baris sebagai kelipatan ukuran font (\`TextStyle.height\`).
  double get height => lineHeight / size;
}

/// Skala tipografi design system: UI Arab, Arab pelajaran, terjemahan, dan angka.
abstract final class MidadType {
${typeStyles}
}
`;
mkdirSync(join(mobile, 'lib/theme'), { recursive: true });
writeFileSync(join(mobile, 'lib/theme/tokens.g.dart'), dart);

// Folder ini sepenuhnya hasil salinan, jadi dikosongkan dulu supaya berkas yang sudah dihapus di sumber ikut hilang.
const content = join(mobile, 'assets/content');
rmSync(content, { recursive: true, force: true });
mkdirSync(content, { recursive: true });

// Materi dan teks: semua JSON di app/src/domain (shaharil, placement, teks maskot, label audio, dan lainnya) serta teks UI.
const domain = join(root, 'app/src/domain');
const jsonFiles = readdirSync(domain).filter((f) => f.endsWith('.json'));
for (const file of jsonFiles) copyFileSync(join(domain, file), join(content, file));
copyFileSync(join(root, 'app/src/i18n/ui.json'), join(content, 'ui.json'));
copyFileSync(join(root, 'design-system/assets/rihlah/curriculum.json'), join(content, 'curriculum.json'));
copyFileSync(join(root, 'design-system/assets/rihlah/routes.json'), join(content, 'routes.json'));

// Materi siap pakai: wahdah, aktivitas, dan bank soal per bahasa dihitung oleh kode web (app/src/domain/content.ts),
// supaya ID soal, urutan acak, dan pilihan jawaban di HP sama persis dengan versi web. Perlu Node yang bisa menjalankan TypeScript (>= 22.18).
const lessons = await import(pathToFileURL(join(root, 'app/src/domain/content.ts')).href);
const units = lessons.SHAHARIL_UNITS.map((unit) => ({ ...unit, activities: lessons.activities(unit) }));
const questions = Object.fromEntries(['id', 'en'].map((lang) => [lang, Object.fromEntries(
  units.flatMap((unit) => unit.activities.map((activity) => [lessons.activityKey(unit.id, activity.id), lessons.questions(unit, activity, lang)])),
)]));
writeFileSync(join(content, 'lessons.json'), JSON.stringify({ units, questions }));

// Media: rekaman MP3 per wahdah, gambar kosakata, emoji, ikon, dan bunyi efek.
const media = {
  audio: 'app/src/assets/audio',
  vocab: 'app/src/assets/vocab',
  emoji: 'app/src/assets/emoji',
  icons: 'app/src/assets/icons',
  sfx: 'app/src/assets/sfx',
  ikon: 'design-system/assets/ikon/illustrated',
};
const mediaFile = /\.(mp3|webp|svg)$/;
for (const [name, source] of Object.entries(media)) {
  cpSync(join(root, source), join(content, name), { recursive: true, filter: (src) => statSync(src).isDirectory() || mediaFile.test(src) });
}

// Flutter hanya membaca subfolder aset yang terdaftar satu per satu di pubspec.yaml.
const folders = ['assets/content/'];
const walk = (dir, rel) => {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    if (!entry.isDirectory()) continue;
    folders.push(`${rel}${entry.name}/`);
    walk(join(dir, entry.name), `${rel}${entry.name}/`);
  }
};
walk(content, 'assets/content/');
const pubspec = readFileSync(join(mobile, 'pubspec.yaml'), 'utf8');
const missing = folders.filter((f) => existsSync(join(mobile, f)) && !pubspec.includes(`- ${f}`));

console.log(`mobile: ${colors.length} warna, ${edges.length} tepi 3D, ${jsonFiles.length + 4} JSON dan media disalin ke mobile/assets/content`);
if (missing.length) {
  console.warn(`Tambahkan ke flutter.assets di mobile/pubspec.yaml:\n${missing.map((f) => `    - ${f}`).join('\n')}`);
  process.exitCode = 1;
}
