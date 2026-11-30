import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { stripInternalNotes, stripInternalNotesPlugin } from '../../../scripts/strip-internal-notes.mjs';

// Catatan internal («_catatan…») dan nama agen/proses internal tidak boleh ikut ke bundel publik; teks Arab, ID/EN, dan struktur data tidak berubah.
const FORBIDDEN = /_catatan|Shaharil|Homuka|Pramabor|Wiljasin|Syamardi|OpenBot/;
const jsonFiles = (dir: string): string[] => readdirSync(dir).flatMap(name => { const path = join(dir, name); return statSync(path).isDirectory() ? jsonFiles(path) : path.endsWith('.json') ? [path] : []; });
const files = jsonFiles('app/src');

describe('catatan internal di berkas data JSON', () => {
  it('ada berkas data yang memuat catatan (agar tes ini bermakna)', () => {
    expect(files.filter(f => readFileSync(f, 'utf8').includes('_catatan')).length).toBeGreaterThan(0);
  });
  it('setelah dibersihkan: tanpa «_catatan» dan tanpa nama agen/proses internal pada SEMUA berkas data', () => {
    for (const file of files) expect(FORBIDDEN.test(stripInternalNotes(readFileSync(file, 'utf8'))), file).toBe(false);
  });
  it('struktur data yang dibaca aplikasi tidak berubah: hanya kunci «_catatan» (tingkat atas) yang hilang; nilai lain sama persis', () => {
    for (const file of files) {
      const original = JSON.parse(readFileSync(file, 'utf8')), cleaned = JSON.parse(stripInternalNotes(readFileSync(file, 'utf8')));
      if (Array.isArray(original)) { expect(cleaned, file).toEqual(original); continue; }
      const { _catatan: _removed, ...rest } = original as Record<string, unknown>;
      expect(cleaned, file).toEqual(rest);
    }
  });
  it('plugin hanya menyentuh berkas .json proyek yang memuat catatan', () => {
    const plugin = stripInternalNotesPlugin();
    expect(plugin.transform('{"a":1}', '/x/app/src/a.json')).toBeNull();
    expect(plugin.transform('{"_catatan":"x","a":1}', '/x/node_modules/p/a.json')).toBeNull();
    expect(plugin.transform('{"_catatan":"x","a":1}', '/x/app/src/a.ts')).toBeNull();
    expect(JSON.parse(plugin.transform('{"_catatan":"x","a":1,"b":{"_catatan":"y","c":2}}', '/x/app/src/a.json?import')!.code)).toEqual({ a: 1, b: { c: 2 } });
  });
});
