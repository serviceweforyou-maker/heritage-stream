// Sanatana360 Service Worker v170.1
const CACHE_NAME = 'sanatana360-cache-v170-1';

// Critical versioned static assets for offline fallback
const CRITICAL_ASSETS = [
  '/tailwind-built.css?v=170.0',
  '/styles.css?v=170.0',
  '/auth-helpers.js?v=169.2',
  '/legal-map-helpers.js?v=166.0',
  '/app-prod.js?v=170.1',
  '/seva-studio.js?v=168.0',
  '/data.js?v=167.0',
  '/ai-sevak-chat.js?v=161.0',
  '/images/hampi.jpg',
  '/images/ganesha.jpg',
  '/images/krishna_cover.jpg',
  '/images/shiva.jpg',
  '/images/dashavatara.jpg',
  '/images/ellora_kailasa.jpg'
];

self.addEventListener('install', (event) => {
  self.skipWaiting();
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      return cache.addAll(CRITICAL_ASSETS).catch((err) => {
        console.warn('Pre-caching non-fatal warning:', err);
      });
    })
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) => {
      return Promise.all(
        keys.filter((key) => key !== CACHE_NAME).map((key) => {
          console.log('Deleting legacy cache:', key);
          return caches.delete(key);
        })
      );
    }).then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;

  const url = new URL(event.request.url);
  if (url.origin !== self.location.origin) return;

  const acceptHeader = event.request.headers.get('accept') || '';
  const isHtmlOrNav =
    event.request.mode === 'navigate' ||
    acceptHeader.includes('text/html') ||
    url.pathname === '/' ||
    url.pathname.endsWith('.html') ||
    url.pathname === '/sw.js';

  // 1. Network-first for API, JSON, HTML pages, and sw.js (never serve stale UI!)
  if (url.pathname.startsWith('/api/') || url.pathname === '/db.json' || isHtmlOrNav) {
    event.respondWith(
      fetch(event.request, { cache: 'no-cache' })
        .then((networkResponse) => {
          if (networkResponse && networkResponse.status === 200 && url.pathname !== '/sw.js' && !url.pathname.startsWith('/api/')) {
            const clone = networkResponse.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(event.request, clone));
          }
          return networkResponse;
        })
        .catch(() => caches.match(event.request))
    );
    return;
  }

  // 2. Stale-while-revalidate for static versioned CSS/JS & images
  event.respondWith(
    caches.match(event.request).then((cachedResponse) => {
      const fetchPromise = fetch(event.request).then((networkResponse) => {
        if (networkResponse && networkResponse.status === 200 && networkResponse.type === 'basic') {
          const responseToCache = networkResponse.clone();
          caches.open(CACHE_NAME).then((cache) => {
            cache.put(event.request, responseToCache);
          });
        }
        return networkResponse;
      }).catch(() => cachedResponse);

      return cachedResponse || fetchPromise;
    })
  );
});
