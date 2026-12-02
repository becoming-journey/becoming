const CACHE = 'becoming-v5';
const ASSETS = ['./', './index.html', './manifest.webmanifest', './becoming-data.js','./nativity-data.js', './supabase.js', './icon-192.png', './icon-512.png'];
self.addEventListener('install', e => {
e.waitUntil(caches.open(CACHE).then(c => Promise.all(ASSETS.map(a => c.add(new Request(a, {cache: 'reload'})).catch(() => {})))).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
e.waitUntil((async () => {
const keys = await caches.keys();
const hadOld = keys.some(k => k !== CACHE);
await Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k)));
await self.clients.claim();
if (hadOld) {
const cs = await self.clients.matchAll({type: 'window'});
cs.forEach(c => { try { c.navigate(c.url); } catch (err) {} });
}
})());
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
