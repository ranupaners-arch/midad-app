// Menyisipkan SVG splash dari design-system/assets/onboarding ke index.html (dev dan build), menggantikan
// penanda <!--splash:nama-berkas-->. Splash tampil sebelum JavaScript dimuat, jadi gambarnya tidak boleh menunggu permintaan lain.
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const dir = fileURLToPath(new URL('../design-system/assets/onboarding/', import.meta.url));

export function inlineSplashPlugin() {
  return {
    name: 'midad-inline-splash',
    transformIndexHtml(html) {
      return html.replace(/<!--splash:([\w-]+)\s+class="([^"]*)"-->/g, (_, file, className) =>
        readFileSync(`${dir}${file}.svg`, 'utf8').trim().replace('<svg ', `<svg class="${className}" aria-hidden="true" `));
    },
  };
}
