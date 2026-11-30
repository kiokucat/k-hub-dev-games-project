/* k-hub Service Worker
 * - ページ(HTML)：ネットワーク優先 → 失敗時にキャッシュ → offline.html
 * - 同一オリジンの静的ファイル：キャッシュ即返し + 裏で更新(stale-while-revalidate)
 * - /api/ とクロスオリジンのPOST等はキャッシュしない
 * 更新したら VERSION を上げると古いキャッシュが消えます。 */
const VERSION = 'khub-v1';
const SHELL = ['/', '/offline.html', '/manifest.webmanifest', '/icon.png', '/icon-192.png', '/icon-512.png', '/favicon-32.png'];
const FONT_HOSTS = ['fonts.googleapis.com', 'fonts.gstatic.com'];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(VERSION).then((c) => Promise.allSettled(SHELL.map((u) => c.add(u)))).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys().then((keys) => Promise.all(keys.filter((k) => k !== VERSION).map((k) => caches.delete(k)))).then(() => self.clients.claim())
  );
});

self.addEventListener('message', (e) => { if (e.data === 'SKIP_WAITING') self.skipWaiting(); });

self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  const sameOrigin = url.origin === location.origin;

  if (sameOrigin && url.pathname.startsWith('/api/')) return; // APIは常にネットワーク
  if (!sameOrigin && !FONT_HOSTS.includes(url.hostname)) return;
  if (req.headers.has('range')) return; // 動画/音声のRangeリクエストは触らない

  if (req.mode === 'navigate') {
    e.respondWith(
      fetch(req)
        .then((res) => { if (res.ok) { const copy = res.clone(); caches.open(VERSION).then((c) => c.put(req, copy)); } return res; })
        .catch(() => caches.match(req).then((r) => r || caches.match('/offline.html')))
    );
    return;
  }

  e.respondWith(
    caches.match(req).then((cached) => {
      const network = fetch(req)
        .then((res) => { if (res && (res.ok || res.type === 'opaque')) { const copy = res.clone(); caches.open(VERSION).then((c) => c.put(req, copy)); } return res; })
        .catch(() => cached);
      return cached || network;
    })
  );
});
