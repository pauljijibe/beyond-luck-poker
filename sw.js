// Nettoyage : l'ancienne version « Poker Coach » installait un service worker.
// Beyond Luck Poker n'en utilise pas. Celui-ci vide les anciens caches puis se retire.
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k.startsWith('poker-coach-')).map((k) => caches.delete(k))))
      .then(() => self.registration.unregister())
  );
});
