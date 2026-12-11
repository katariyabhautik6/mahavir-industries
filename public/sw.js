const CACHE_NAME = 'mahavir-industries-v5';
const APP_SHELL_URLS = [
  '/',
  '/index.html',
  '/manifest.webmanifest',
  '/icons/icon-192.png',
  '/icons/icon-512.png',
  '/images/ankur-logo.png',
  '/images/products/lpl-detergent-powder.jpg',
  '/images/products/detergent-powder.jpg',
  '/images/products/washing-powder.jpg',
  '/images/products/ankur-bar-cake.jpg',
  '/images/products/liquid-detergent.jpg',
  '/images/products/dishwash-liquid.jpg',
  '/images/products/ankur-cleaning-cake.jpg',
  '/images/products/ankur-washing-powder.jpg',
  '/images/products/ankur-cleaning-powder.jpg',
  '/images/products/sabras-box.jpg',
  '/images/products/sabras-maha-bar.jpg',
  '/images/products/lpl-powder-real.jpg',
  '/images/products/mahavir-washing-soap.jpg',
  '/images/products/loose-detergent-cake.jpg',
  '/images/products/detergent-cake.jpg',
  '/images/products/washing-soap.jpg',
  '/images/products/bulk-dishwashing-liquid.jpg',
  '/images/products/toilet-soap.jpg',
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches
      .open(CACHE_NAME)
      .then((cache) => cache.addAll(APP_SHELL_URLS))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys
            .filter((key) => key !== CACHE_NAME)
            .map((key) => caches.delete(key))
        )
      )
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET') return;

  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;

  if (request.mode === 'navigate') {
    event.respondWith(
      fetch(request)
        .then((response) => {
          const copy = response.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put('/index.html', copy));
          return response;
        })
        .catch(() => caches.match('/index.html'))
    );
    return;
  }

  event.respondWith(
    caches.match(request).then((cached) => {
      const networkFetch = fetch(request)
        .then((response) => {
          if (response && response.status === 200) {
            const copy = response.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(request, copy));
          }
          return response;
        })
        .catch(() => cached);

      return cached || networkFetch;
    })
  );
});
