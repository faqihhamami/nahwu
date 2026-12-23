/* Agar aplikasi jalan tanpa internet. VERSI dan FILE ditulis ulang oleh alat/gabung.py. */
const VERSI = 'nahwu-d14b5c8484';
const FILE = ["./", "index.html", "manifest.webmanifest", "css/style.css", "js/app.js", "js/arab.js", "js/data.js", "js/halaman.js", "js/latihan.js", "js/level.js", "js/penyimpanan.js", "js/sesi.js", "js/soal.js", "js/ulangan.js", "data/indeks.json", "data/kamus.json", "data/level-01.json", "data/level-02.json", "data/level-03.json", "data/level-04.json", "data/level-05.json", "data/level-06.json", "data/level-07.json", "data/level-08.json", "data/level-09.json", "data/level-10.json", "data/level-11.json", "data/level-12.json", "data/level-13.json", "data/level-14.json", "data/level-15.json", "data/level-16.json", "data/level-17.json", "data/level-18.json", "data/level-19.json", "data/level-20.json", "data/level-21.json", "data/level-22.json", "data/level-23.json", "data/level-24.json", "data/penempatan.json", "data/tasrif.json", "ikon/ikon-192.png", "ikon/ikon-512.png"];
self.addEventListener('install', e => e.waitUntil(caches.open(VERSI).then(c => c.addAll(FILE.map(f => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x.startsWith('nahwu-') && x !== VERSI && x !== 'nahwu-font').map(x => caches.delete(x)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  const u = new URL(e.request.url);
  if (/fonts\.(googleapis|gstatic)\.com$/.test(u.hostname)) {
    e.respondWith(caches.open('nahwu-font').then(async c => (await c.match(e.request)) || fetch(e.request).then(r => { if (r.ok || r.type === 'opaque') c.put(e.request, r.clone()); return r; })));
  } else if (u.origin === location.origin) {
    e.respondWith(caches.open(VERSI).then(async c => (await c.match(e.request, { ignoreSearch: true })) || fetch(e.request)));
  }
});
