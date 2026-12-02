const CACHE = 'becoming-v4';
const ASSETS = ['./', './index.html', './manifest.webmanifest', './becoming-data.js', './supabase.js', './icon-192.png', './icon-512.png'];
self.addEventListener('install', e => {
e.waitUntil(caches.open(CACHE).then(c => Promise.all(ASSETS.map(a => c.add(new Request(a, {cache: 'reload'})).catch(() => {})))).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
if (e.request.method !== 'GET') return;
const url = new URL(e.request.url);
if (url.origin !== location.origin) return;
e.respondWith(
fetch(e.request, {cache: 'no-cache'}).then(r => {
if (r && r.ok) { const cp = r.clone(); caches.open(CACHE).then(c => c.put(e.request, cp)); }
return r;
}).catch(() => caches.match(e.request).then(hit => hit || caches.match('./index.html')))
);
});
