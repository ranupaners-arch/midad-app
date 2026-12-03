#!/usr/bin/env node
// Menyiapkan aplikasi Flutter (mobile/) dari sumber bersama:
// 1. design-system/tokens.json -> mobile/lib/theme/tokens.g.dart (warna terang/gelap, jarak, radius, ukuran, tepi 3D).
// 2. Materi (shaharil.json, curriculum.json, routes.json) -> mobile/assets/content/ (tidak di-commit).
// Pakai: node scripts/sync-mobile.mjs
import { copyFileSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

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
`;
mkdirSync(join(mobile, 'lib/theme'), { recursive: true });
writeFileSync(join(mobile, 'lib/theme/tokens.g.dart'), dart);

const content = join(mobile, 'assets/content');
mkdirSync(content, { recursive: true });
copyFileSync(join(root, 'app/src/domain/shaharil.json'), join(content, 'shaharil.json'));
copyFileSync(join(root, 'design-system/assets/rihlah/curriculum.json'), join(content, 'curriculum.json'));
copyFileSync(join(root, 'design-system/assets/rihlah/routes.json'), join(content, 'routes.json'));

console.log(`mobile: ${colors.length} warna, ${edges.length} tepi 3D, materi disalin ke mobile/assets/content`);
