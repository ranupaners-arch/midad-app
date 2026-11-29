import { defineConfig } from 'astro/config';

// Landing disajikan di "/", aplikasi belajar di "/app/" (lihat deploy/nginx.conf).
export default defineConfig({
  site: process.env.SITE_URL ?? 'http://localhost:4321',
  outDir: '../dist/landing',
  trailingSlash: 'ignore',
  build: { format: 'directory' },
  server: { host: '127.0.0.1', port: 4321 },
});
