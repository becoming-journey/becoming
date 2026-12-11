const CACHE = 'becoming-v95';
const ASSETS = ['./', './index.html', './manifest.webmanifest', './becoming-data.js','./nativity-data.js','./i18n.js?v=87','./lang-en.js','./lang-fr.js','./lang-en-extra.js','./lang-fr-extra.js','./simplify.js','./ot-kids.js','./coptic.js','./kiahk-data.js','./kiahk.js?v=90','./kiahk.css?v=95','./system.css?v=87','./icon-mosaic.jpg','./garden.jpg','./votd.js','./bible-api.js', './supabase.js', './icon-192.png', './icon-512.png'];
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
/* warm daily reminders (periodic background sync, installed app on Android Chrome) + tap opens the app */
const BV_MSGS=[
n=>'صباح الخير 🌅 اليوم '+n+' من ٤٣ مستنيكي. دقايق مع كلمة ربنا تفرق.',
n=>'ربنا مستنيكي النهارده 🕊️ حتى خمس دقايق كفاية.',
n=>'فعل محبة صغير النهارده بيفرق ♡ افتحي اليوم '+n+' وشوفيه.',
n=>'إزيك النهارده؟ تعالي كمّلي رحلتك، الميلاد قرب 🎄',
n=>'جهّزي قلبك النهارده لاستقبال المسيح 🌟'
];
function bvDay(){const now=new Date();return Math.round((Date.UTC(now.getFullYear(),now.getMonth(),now.getDate())-Date.UTC(2026,10,25))/86400000)+1}
function bvAr(n){return String(n).replace(/\d/g,d=>'٠١٢٣٤٥٦٧٨٩'[d])}
self.addEventListener('periodicsync',e=>{
if(e.tag!=='becoming-daily')return;
e.waitUntil((async()=>{
const n=bvDay();if(n<1||n>43)return;
if(new Date().getHours()<9)return;
const tag='bv-'+new Date().toISOString().slice(0,10);
const ex=await self.registration.getNotifications({tag});if(ex.length)return;
await self.registration.showNotification('BECOMING · اليوم '+bvAr(n)+' من ٤٣',{body:BV_MSGS[n%BV_MSGS.length](bvAr(n)),icon:'icon-192.png',badge:'icon-192.png',tag,lang:'ar',dir:'rtl',data:{url:'./'}});
})())});
/* real web push: server-sent warm daily messages arrive even with the app closed */
self.addEventListener('push',e=>{
let d={};try{d=e.data?e.data.json():{}}catch(err){d={body:e.data?e.data.text():''}}
e.waitUntil(self.registration.showNotification(d.title||'BECOMING',{body:d.body||'',icon:'icon-192.png',badge:'icon-192.png',tag:d.tag||('bv-push-'+Date.now()),lang:'ar',dir:'rtl',data:{url:d.url||'./'}}));
});
self.addEventListener('notificationclick',e=>{
e.notification.close();
const target=(e.notification.data&&e.notification.data.url)||'./';
e.waitUntil((async()=>{const cs=await self.clients.matchAll({type:'window',includeUncontrolled:true});
for(const c of cs){if('focus' in c){try{c.navigate(target)}catch(err){}return c.focus()}}
return self.clients.openWindow(target)})())});
