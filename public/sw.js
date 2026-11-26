// Lecture hors ligne : les pages sont gardées en cache et mises à jour dès qu'il y a du réseau.
const CACHE = 'devenir-prof-v1';
const BASE = new URL(self.registration.scope).pathname; // « /devenir-prof/ »
const PAGES = ['', 'metier/', 'parcours/', 'postuler/', 'calendrier/', 'dossier/', 'candidatures/', 'sources/'].map(p => BASE + p);

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(PAGES)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== location.origin) return;
  // Réseau d'abord (infos à jour), cache si hors ligne.
  e.respondWith(
    fetch(req)
      .then(res => { if (res.ok) { const copy = res.clone(); caches.open(CACHE).then(c => c.put(req, copy)); } return res; })
      .catch(() => caches.match(req).then(r => r || caches.match(BASE)))
  );
});
