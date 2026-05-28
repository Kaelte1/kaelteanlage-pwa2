const CACHE_NAME = 'kreutztraeger-kaelteanlage-v1.0.0';
const OFFLINE_URL = 'offline.html';

const urlsToCache = [
  './',
  './index.html',
  './manifest.json',
  './offline.html',
  './icons/icon-192x192.png',
  './icons/icon-512x512.png'
];

// Installation
self.addEventListener('install', (event) => {
  console.log('[Service Worker] Installation gestartet');
  
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then((cache) => {
        console.log('[Service Worker] Cache geöffnet');
        return cache.addAll(urlsToCache);
      })
      .then(() => {
        console.log('[Service Worker] Alle Dateien gecacht');
        return self.skipWaiting();
      })
  );
});

// Aktivierung
self.addEventListener('activate', (event) => {
  console.log('[Service Worker] Aktivierung gestartet');
  
  event.waitUntil(
    caches.keys().then((cacheNames) => {
      return Promise.all(
        cacheNames.map((cacheName) => {
          if (cacheName !== CACHE_NAME) {
            console.log('[Service Worker] Lösche alten Cache:', cacheName);
            return caches.delete(cacheName);
          }
        })
      );
    }).then(() => {
      console.log('[Service Worker] Aktivierung abgeschlossen');
      return self.clients.claim();
    })
  );
});

// Fetch
self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;

  event.respondWith(
    caches.match(event.request)
      .then((response) => {
        if (response) {
          console.log('[Service Worker] Aus Cache geladen:', event.request.url);
          return response;
        }

        return fetch(event.request)
          .then((response) => {
            if (!response || response.status !== 200 || response.type !== 'basic') {
              return response;
            }

            const responseToCache = response.clone();

            caches.open(CACHE_NAME)
              .then((cache) => {
                cache.put(event.request, responseToCache);
              });

            return response;
          })
          .catch(() => {
            console.log('[Service Worker] Offline - zeige Fallback');
            return caches.match(OFFLINE_URL);
          });
      })
  );
});
