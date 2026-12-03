import { defineConfig } from 'astro/config';

// Landing dan PWA memakai virtual host terpisah (lihat deploy/nginx.conf).
export default defineConfig({
  site: process.env.SITE_URL ?? 'https://midad.kukerjain.dev',
  outDir: '../dist/landing',
  trailingSlash: 'ignore',
  build: { format: 'directory' },
  server: { host: '127.0.0.1', port: 4321 },
  // Bahasa Inggris kini bawaan di "/"; alamat lama /en/... dialihkan agar tautan yang sudah beredar tetap jalan.
  redirects: { '/en': '/', '/en/tentang': '/tentang', '/en/masuk': '/masuk' },
});
