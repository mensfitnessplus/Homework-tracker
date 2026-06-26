// Update the version string below to force the app to cache new files and delete the old cache
const CACHE_VERSION = 'hw-tracker-v1.0.1';

// List of core files to cache for offline availability
const ASSETS_TO_CACHE = [
  './',
  './index.html',
  './manifest.json',
  // You can add your app icons to the cache below once you have created them
  // './icon-192.png',
  // './icon-512.png'
];

// --- Install Event ---
// Triggers when the Service Worker is registered for the first time or updated.
// It opens our cache and adds all required assets.
self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_VERSION).then((cache) => {
      console.log(`[Service Worker] Caching offline assets in: ${CACHE_VERSION}`);
      return cache.addAll(ASSETS_TO_CACHE);
    })
  );
  // Forces the waiting service worker to become the active service worker
  self.skipWaiting();
});

// --- Activate Event ---
// Triggers after install. We use it to clean up old caches that don't match our CACHE_VERSION
self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((cacheNames) => {
      return Promise.all(
        cacheNames.map((cacheName) => {
          // If the cache key doesn't match our current cache version, delete it
          if (cacheName !== CACHE_VERSION) {
            console.log(`[Service Worker] Deleting old cache: ${cacheName}`);
            return caches.delete(cacheName);
          }
        })
      );
    })
  );
  // Ensure the service worker controls the clients immediately
  self.clients.claim();
});

// --- Fetch Event ---
// Intercepts network requests and serves them from the Cache if available (Cache-First strategy)
self.addEventListener('fetch', (event) => {
  event.respondWith(
    caches.match(event.request).then((cachedResponse) => {
      // 1. Return cached response if we have it
      if (cachedResponse) {
        return cachedResponse;
      }
      
      // 2. Otherwise, fetch from the network
      return fetch(event.request).catch(() => {
        // Optional: If offline and network fails, you could return an offline fallback page here
        // return caches.match('./offline.html');
      });
    })
  );
});
