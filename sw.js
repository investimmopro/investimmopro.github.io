// Service worker : permet l'installation et l'usage hors ligne des simulateurs.
const CACHE = 'ip-v11';
const ASSETS = [
  './', 'index.html', 'cgv.html', 'mentions-legales.html', 'i18n.js', 'i18n-legal.js', 'simulateur.js', 'pwa.js',
  'marchand-de-biens/', 'marchand-de-biens/moteur.js', 'marchand-de-biens/marchand.js',
  'promoteur/', 'promoteur/promoteur.css', 'promoteur/moteur.js', 'promoteur/promoteur.js', 'logo/logo-96.png',
  'fonts/fonts.css', 'fonts/inter.woff2', 'fonts/fraunces.woff2',
  'commun/commun.css', 'commun/menu.js',
  'videos/video.css', 'videos/video.js',
  'favicon.png', 'apple-touch-icon.png',
  'icons/icon-192.png', 'icons/icon-512.png', 'manifest.webmanifest'
];
self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(ASSETS)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
// Réseau d'abord (contenu toujours à jour), cache en secours hors ligne.
self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== location.origin) return;
  // Vidéos : requêtes partielles (Range), non mises en cache.
  if (req.headers.has('range') || req.destination === 'video') return;
  e.respondWith(
    fetch(req).then(res => {
      // Seules les réponses valides (200) sont mises en cache : pas de page 404 gardée hors ligne.
      if (res.ok && res.status === 200 && res.type === 'basic') {
        const copy = res.clone();
        caches.open(CACHE).then(c => c.put(req, copy));
      }
      return res;
    }).catch(() => caches.match(req).then(r => r || caches.match('index.html')))
  );
});
