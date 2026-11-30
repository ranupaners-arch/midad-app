// Catatan internal (kunci «_catatan…» di berkas JSON data) menjelaskan asal teks untuk tim dan boleh menyebut nama proses/agen internal.
// Catatan itu tetap ada di sumber (untuk telusur), tetapi TIDAK boleh ikut ke bundel publik. Plugin ini membuangnya saat build/dev;
// teks Arab, terjemahan ID/EN, dan struktur data yang dibaca aplikasi tidak berubah.
export const INTERNAL_NOTE_KEY = /^_catatan/;

export function stripInternalNotes(text) {
  const strip = value => Array.isArray(value)
    ? value.map(strip)
    : value && typeof value === 'object'
      ? Object.fromEntries(Object.entries(value).filter(([key]) => !INTERNAL_NOTE_KEY.test(key)).map(([key, item]) => [key, strip(item)]))
      : value;
  return JSON.stringify(strip(JSON.parse(text)));
}

export function stripInternalNotesPlugin() {
  return {
    name: 'midad-strip-internal-notes',
    enforce: 'pre',
    transform(code, id) {
      const file = id.split('?')[0].replace(/\\/g, '/');
      if (!file.endsWith('.json') || file.includes('/node_modules/') || !code.includes('_catatan')) return null;
      return { code: stripInternalNotes(code), map: null };
    },
  };
}
