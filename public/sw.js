// Beyond Luck Poker · V12.9 : permet l'installation sur l'écran d'accueil.
// Réseau d'abord : en ligne, la dernière version est toujours servie.
// La copie enregistrée ne sert qu'hors connexion.
const CACHE = 'beyond-luck-v12.9';

self.addEventListener('install', () => self.skipWaiting());

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const request = event.request;
  if (request.method !== 'GET' || request.mode !== 'navigate') return;
  if (new URL(request.url).origin !== self.location.origin) return;
  event.respondWith(
    fetch(request)
      .then((response) => {
        if (response.ok) {
          const copy = response.clone();
          caches.open(CACHE).then((cache) => cache.put('./', copy)).catch(() => {});
        }
        return response;
      })
      .catch(() => caches.match('./').then((hit) => hit || Response.error()))
  );
});
