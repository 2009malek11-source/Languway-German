/* Languway German – service worker: caches the static app shell */
const V = 'lg-v33';
const SHELL = ['./', 'photos.js', 'img-manifest.json', 'content2.js', 'ar7.js', 'ar8.js', 'id-i18n.js', 'placement2.js', 'lessons2.js', 'learner.js', 'central.js', 'consent.js', 'central-config.js', 'index.html', 'app.css', 'views.css', 'theme.css', 'art.js', 'anim.js', 'figart.js', 'home.js', 'learn.js', 'settings2.js', 'profile2.js', 'app.js', 'views1.js', 'views2.js', 'views3.js', 'views4.js', 'views5.js', 'views6.js', 'core.js', 'content.js', 'theme-init.js', 'boot.js', 'qr.js', 'ar1.js', 'ar2.js', 'ar3.js', 'ar4.js', 'ar5.js', 'ar6.js', 'lang-fr.js', 'lang-es.js', 'lang-tr.js', 'lang-ru.js', 'lang-id.js', 'lang-fa.js', 'lang-ur.js', 'lang-zh.js', 'lang-hi.js', 'icon-512.png', 'icon-maskable-512.png', 'apple-touch-icon.png', 'i18n.js', 'visual.js', 'manifest.webmanifest', 'logo.png', 'preload.js', 'version.json', 'scene1.jpg', 'scene2.jpg', 'scene3.jpg', 'scene4.jpg', 'hero.jpg', 'side.jpg', 'banner.jpg','logo-round.png', 'logo-mark.png', 'favicon.png', 'icon-192.png'];
self.addEventListener('install', e => { e.waitUntil(caches.open(V).then(c => Promise.all(SHELL.map(u => c.add(u).catch(() => {})))).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== V && k !== 'lg-img').map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  const r = e.request, u = new URL(r.url);
  if (r.method === 'GET' && u.hostname === 'upload.wikimedia.org') {
    /* photos: remember every photo once seen, so it still shows if Wikimedia is unreachable later */
    e.respondWith(caches.open('lg-img').then(c => c.match(r).then(m => m || fetch(r).then(res => { if (res.ok || res.type === 'opaque') { c.put(r, res.clone()); c.keys().then(k => { if (k.length > 400) c.delete(k[0]); }); } return res; }))));
    return;
  }
  if (r.method !== 'GET' || u.origin !== location.origin || u.pathname.startsWith('/api/')) return;
  e.respondWith(Promise.race([fetch(r), new Promise((_, rej) => setTimeout(() => rej(new Error('slow')), 25000))]).then(res => { if (res.ok) { const cp = res.clone(); caches.open(V).then(c => c.put(r, cp)); } return res; }).catch(() => caches.match(r).then(m => m || (r.mode === 'navigate' ? caches.match('index.html') : Response.error()))));
});
