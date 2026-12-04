import type { APIRoute } from 'astro';
import { DEFAULT_LANG, LANGS, localePath } from '../i18n';

// Halaman yang diindeks (masuk/ bertanda noindex dan sengaja tidak ada). Tiap alamat memuat padanan bahasanya (hreflang)
// agar sama dengan <link rel="alternate"> di setiap halaman.
const pages = ['/', '/tentang/'];
export const GET: APIRoute = ({ site }) => {
  const abs = (lang: (typeof LANGS)[number], page: string) => new URL(localePath(lang, page), site).href;
  const urls = pages.flatMap((page) => LANGS.map((lang) => {
    const alternates = [...LANGS.map((l) => `<xhtml:link rel="alternate" hreflang="${l}" href="${abs(l, page)}"/>`), `<xhtml:link rel="alternate" hreflang="x-default" href="${abs(DEFAULT_LANG, page)}"/>`];
    return `<url><loc>${abs(lang, page)}</loc>${alternates.join('')}</url>`;
  }));
  return new Response(`<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">${urls.join('')}</urlset>`, { headers: { 'Content-Type': 'application/xml' } });
};
