import type { APIRoute } from 'astro';

// Perayap pencarian dan asisten AI yang sengaja diizinkan membaca seluruh situs. Semua halaman yang tidak ingin diindeks
// (mis. /masuk/) sudah memakai meta noindex, jadi tidak perlu diblokir di sini.
// Catatan: perayap yang punya grup sendiri mengabaikan grup "*", maka tiap grup memuat Allow lengkap.
const crawlers = [
  // OpenAI: pencarian ChatGPT, pelatihan, dan permintaan pengguna
  'OAI-SearchBot', 'GPTBot', 'ChatGPT-User',
  // Perplexity
  'PerplexityBot', 'Perplexity-User',
  // Google dan Gemini
  'Googlebot', 'Google-Extended',
  // Anthropic (Claude)
  'ClaudeBot', 'Claude-SearchBot', 'Claude-User',
  // Bing (indeks yang dipakai pencarian ChatGPT dan Copilot)
  'Bingbot',
];

export const GET: APIRoute = ({ site }) => {
  const groups = crawlers.map((ua) => `User-agent: ${ua}\nAllow: /\n`);
  const body = `${groups.join('\n')}\nUser-agent: *\nAllow: /\n\nSitemap: ${new URL('/sitemap.xml', site)}\n`;
  return new Response(body, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
};
