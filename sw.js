// Pagepilot Maruf command box: home-screen app cache
// Only this site's own files are cached. Login and data (Supabase) always go straight to the internet.
<<<<<<< HEAD
const CACHE = 'pm-prompts-howto-live1-send2-pro2-make1-pilot1-usa1-ai1';
const FILES = ['./','index.html','manifest.webmanifest','fonts/hind-siliguri-bold.woff2','fonts/hind-siliguri-500-bn.woff2','fonts/hind-siliguri-500-latin.woff2','img/maruf.jpg','icons/icon-192.png','icons/icon-512.png','icons/apple-touch-icon.png'];
=======
const CACHE = 'pm-prompts-howto-live1-send2-pro2-make1-pilot1-usa1-one1';
const FILES = ['./','index.html','manifest.webmanifest','fonts/hind-siliguri-bold.woff2','fonts/hind-siliguri-500-bn.woff2','fonts/bangla-one-500.woff2','fonts/hind-siliguri-500-latin.woff2','img/maruf.jpg','icons/icon-192.png','icons/icon-512.png','icons/apple-touch-icon.png'];
>>>>>>> origin/main
FILES.push('lab.js','n8n.json');
FILES.push('home.js','dock.js','premium.js','retention.js','howto.js');
FILES.push('toon.js','snd/click.mp3','snd/impact.mp3','snd/boom.mp3','snd/ding.mp3','snd/whoosh.mp3','snd/cash.mp3','snd/cam.mp3');
FILES.push('voice.js');
FILES.push('send.js','make.js','pilot.js','usa.js','ai.js');
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES.map(f => new Request(f, {cache: 'reload'})))).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== location.origin) return;          // Supabase, fonts from elsewhere: never touched
  if (/admin-/i.test(url.pathname)) return;             // admin page: never cached
  const isPage = req.mode === 'navigate' || /\.html$|\/$/.test(url.pathname);
  // network first (a refresh always gets the newest version), cache only when offline
  e.respondWith(fetch(isPage ? new Request(req, {cache: 'no-cache'}) : req).then(r => {
    if (r.ok && r.type === 'basic') { const copy = r.clone(); caches.open(CACHE).then(c => c.put(req, copy)); }
    return r;
  }).catch(() => caches.match(req, {ignoreSearch: true}).then(r => r || (isPage ? caches.match('index.html') : Response.error()))));
});
