// Service worker: game tetap bisa dimainkan offline setelah dibuka sekali.
// Naikkan VERSI setiap kali ada perubahan file supaya pemain mendapat versi baru.
const VERSI = 'kos-v1.5.1';
const FILE = [
  './',
  'index.html',
  'style.css',
  'manifest.webmanifest',
  'js/app.js',
  'js/audio.js',
  'js/config.js',
  'js/data.js',
  'js/engine.js',
  'js/kartu-baru.js',
  'js/kartu-tambahan.js',
  'js/kartu-v12.js',
  'js/musik.js',
  'js/cerita.js',
  'js/share.js',
  'js/kode.js',
  'js/kode-bersama.js',
  'js/traktir.js',
  'aset/latar/dapur.webp',
  'aset/latar/gerbang.webp',
  'aset/latar/jemuran.webp',
  'aset/latar/kamar.webp',
  'aset/latar/kamarmandi.webp',
  'aset/latar/minimarket.webp',
  'aset/latar/teras.webp',
  'aset/latar/warung.webp',
  'aset/tokoh/butagih-biasa.webp',
  'aset/tokoh/butagih-curiga.webp',
  'aset/tokoh/butagih-kaget.webp',
  'aset/tokoh/butagih-marah.webp',
  'aset/tokoh/butagih-senang.webp',
  'aset/tokoh/dodo-biasa.webp',
  'aset/tokoh/dodo-curiga.webp',
  'aset/tokoh/dodo-kaget.webp',
  'aset/tokoh/dodo-marah.webp',
  'aset/tokoh/dodo-senang.webp',
  'aset/tokoh/pakirit-biasa.webp',
  'aset/tokoh/pakirit-curiga.webp',
  'aset/tokoh/pakirit-kaget.webp',
  'aset/tokoh/pakirit-marah.webp',
  'aset/tokoh/pakirit-senang.webp',
  'aset/tokoh/pakrt-kaget.webp',
  'aset/tokoh/pakrt-santai.webp',
  'aset/tokoh/pakrt-sinis.webp',
  'aset/tokoh/tata-biasa.webp',
  'aset/tokoh/tata-curiga.webp',
  'aset/tokoh/tata-kaget.webp',
  'aset/tokoh/tata-marah.webp',
  'aset/tokoh/tata-senang.webp',
  'ikon/icon-192.png',
  'ikon/icon-512.png',
  'ikon/maskable-512.png'
];
self.addEventListener('install', (e) => {
  // cache: 'reload' supaya file baru diambil langsung dari server, bukan dari cache HTTP lama.
  e.waitUntil(caches.open(VERSI).then((c) => c.addAll(FILE.map((f) => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting()));
});
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== VERSI).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', (e) => {
  const req = e.request;
  const url = new URL(req.url);
  if (req.method !== 'GET' || url.origin !== location.origin) return;
  // Komik (/komik/) tidak dilayani service worker game: episode baru harus langsung terlihat.
  if (url.pathname.startsWith(new URL('komik', self.registration.scope).pathname)) return;
  // cache: 'no-cache' = selalu tanya server dulu (murah, cukup cek perubahan), jadi link dan pengaturan baru langsung sampai.
  if (req.mode === 'navigate') {
    e.respondWith(fetch(req, { cache: 'no-cache' }).catch(() => caches.match('index.html')));
    return;
  }
  // Kode dan tampilan (js, css, manifest): ambil dari server dulu supaya pembaruan langsung terasa, cache hanya cadangan offline.
  if (/\.(js|css|webmanifest|json)$/.test(url.pathname)) {
    e.respondWith(fetch(req, { cache: 'no-cache' }).then((res) => {
      if (res.ok) { const salin = res.clone(); caches.open(VERSI).then((c) => c.put(req, salin)); }
      return res;
    }).catch(() => caches.match(req, { ignoreSearch: true })));
    return;
  }
  e.respondWith(caches.match(req, { ignoreSearch: true }).then((hit) => hit || fetch(req).then((res) => {
    if (res.ok) { const salin = res.clone(); caches.open(VERSI).then((c) => c.put(req, salin)); }
    return res;
  })));
});
