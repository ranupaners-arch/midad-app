import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { fileURLToPath } from 'node:url';
import { VitePWA } from 'vite-plugin-pwa';
import { stripInternalNotesPlugin } from './scripts/strip-internal-notes.mjs';
import { inlineSplashPlugin } from './scripts/inline-splash.mjs';

export default defineConfig({
  root: 'app',
  base: './',
  plugins: [stripInternalNotesPlugin(), inlineSplashPlugin(), react(), VitePWA({
    registerType: 'prompt',
    injectRegister: false,
    includeAssets: ['icon.svg', 'icon-192.png', 'icon-512.png', 'icon-maskable-512.png', 'apple-touch-icon.png', 'favicon.svg', 'favicon.ico', 'favicon-16.png', 'favicon-32.png'],
    manifest: {
      id: './', name: 'مِدَاد — Midad', short_name: 'مِدَاد', lang: 'ar', dir: 'rtl', start_url: './', scope: './',
      description: 'تَعَلَّمِ الْعَرَبِيَّةَ قَطْرَةً قَطْرَةً', display: 'standalone', background_color: '#fbf6ec', theme_color: '#0f766e',
      icons: [
        { src: 'icon-192.png', sizes: '192x192', type: 'image/png', purpose: 'any' },
        { src: 'icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'any' },
        { src: 'icon-maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
      ],
    },
    workbox: {
      cacheId: 'midad',
      cleanupOutdatedCaches: true,
      clientsClaim: true,
      skipWaiting: false,
      navigateFallback: 'index.html',
      // Audio: precache HANYA w01 (klip Wahdah 1). w02 diunduh saat dipakai (runtimeCaching CacheFirst); w03 tanpa klip (suara perangkat).
      globPatterns: ['**/*.{js,css,html,svg,png,webp,woff2,woff,txt}', 'audio/w01/*.mp3', 'audio/placement/*.mp3', 'assets/{world-countries,journey-countries,indonesia-province-lines}-*.json'],
      importScripts: ['sw-audio.js'],   // jawaban Range (206) untuk Safari/iOS + penyimpanan w02 saat pertama dipakai
      runtimeCaching: [{ urlPattern: ({ url }) => /\/audio\/w02\/[^/]+\.mp3$/.test(url.pathname), handler: 'CacheFirst', options: { cacheName: 'midad-audio-w02', expiration: { maxEntries: 120 }, cacheableResponse: { statuses: [200] }, rangeRequests: true } }],
    },
    devOptions: { enabled: false },
  })],
  server: { host: '127.0.0.1', port: 5173, strictPort: true, fs: { allow: [fileURLToPath(new URL('.', import.meta.url))] } },
  preview: { host: '127.0.0.1', port: 4173, strictPort: true },
  build: {
    outDir: '../dist/app', emptyOutDir: true,
    rollupOptions: { output: { assetFileNames: asset => { const source = (asset.originalFileNames?.[0] ?? '').replace(/\\/g, '/'), wahdah = /assets\/audio\/(w\d\d|placement)\//.exec(source)?.[1]; return wahdah ? `audio/${wahdah}/[name]-[hash][extname]` : 'assets/[name]-[hash][extname]'; } } },   // klip audio dikelompokkan per wahdah agar precache bisa memilih w01
  },
});
