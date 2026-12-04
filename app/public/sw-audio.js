// Tambahan service worker untuk klip audio (dimuat lewat importScripts di sw.js buatan VitePWA).
// 1) Safari/iOS meminta klip audio dengan header Range dan hanya mau memutar bila dijawab 206: jawab permintaan Range dari cache (precache w01 atau cache w02).
// 2) w02 tidak di-precache (diunduh saat dipakai): saat permintaan Range w02 belum ada di cache, unduh klip UTUH di latar belakang dan simpan ke 'midad-audio-w02';
//    lalu jawab permintaan Range dari klip utuh itu (sekali unduh, tidak dua kali). Bila gagal, dilayani jaringan. w03 tidak punya klip (suara perangkat).
const AUDIO = /\/audio\/(w\d\d)\/[^/]+\.mp3$/;
const W02_CACHE = 'midad-audio-w02', W02_MAX = 120;
async function trim(cache) { const keys = await cache.keys(); for (const k of keys.slice(0, Math.max(0, keys.length - W02_MAX))) await cache.delete(k); }
function partial(response, buffer, range) {
  const m = /bytes=(\d*)-(\d*)/.exec(range), size = buffer.byteLength;
  let start = m && m[1] !== '' ? Number(m[1]) : 0, end = m && m[2] !== '' ? Number(m[2]) : size - 1;
  if (m && m[1] === '' && m[2] !== '') { start = Math.max(0, size - Number(m[2])); end = size - 1; }   // bytes=-N (N byte terakhir)
  if (!m || start >= size || start > end) return new Response(null, { status: 416, headers: { 'Content-Range': `bytes */${size}` } });
  end = Math.min(end, size - 1);
  return new Response(buffer.slice(start, end + 1), { status: 206, statusText: 'Partial Content', headers: { 'Content-Type': response.headers.get('Content-Type') || 'audio/mpeg', 'Content-Length': String(end - start + 1), 'Content-Range': `bytes ${start}-${end}/${size}`, 'Accept-Ranges': 'bytes' } });
}
self.addEventListener('fetch', event => {
  const request = event.request, range = request.headers.get('range');
  if (request.method !== 'GET') return;
  const match = AUDIO.exec(new URL(request.url).pathname); if (!match) return;
  if (!range) {   // tanpa Range: w02 disimpan saat pertama dipakai (CacheFirst); w01 ditangani precache
    if (match[1] !== 'w02') return;
    event.respondWith((async () => {
      const cache = await caches.open(W02_CACHE), hit = await cache.match(request.url);
      if (hit) return hit;
      const response = await fetch(request); if (response.ok && response.status === 200) { await cache.put(request.url, response.clone()); await trim(cache); }
      return response;
    })());
    return;
  }
  event.respondWith((async () => {
    const hit = await caches.match(request.url, { ignoreSearch: true });
    if (hit) return partial(hit, await hit.arrayBuffer(), range);
    if (match[1] === 'w02') {   // belum di cache: unduh klip utuh SEKALI, simpan, lalu jawab Range dari klip itu
      try {
        const full = await fetch(request.url);
        if (full.ok && full.status === 200) {
          const cache = await caches.open(W02_CACHE);
          event.waitUntil(cache.put(request.url, full.clone()).then(() => trim(cache)));
          return partial(full, await full.arrayBuffer(), range);
        }
      } catch { /* jaringan gagal: coba permintaan asli di bawah */ }
    }
    return fetch(request);
  })());
});
