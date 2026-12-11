const CACHE_NAME = 'srimart-cache-v58';
const urlsToCache = [
  './index.html',
  './manifest.json',
  './css/style.css',
  './css/navbar.css',
  './css/home.css',
  './css/category.css',
  './css/categories-hub.css',
  './css/responsive.css',
  './css/checkout.css',
  './css/product-details.css',
  './css/auth.css',
  './css/cart.css',
  './css/products.css',
  './css/orders.css',
  './css/payment.css',
  './css/map.css',
  './js/data.js',
  './js/core/storage.js',
  './js/core/state.js',
  './js/core/i18n.js',
  './js/core/recommendations.js',
  './js/core/calculations.js',
  './js/core/filters.js',
  './js/core/mapTiles.js',
  './js/core/categoryStats.js',
  './js/core/adminApi.js',
  './js/components/productCard.js',
  './js/components/listingCart.js',
  './js/features/theme.js',
  './js/features/navbar.js',
  './js/features/category.js',
  './js/features/categories-hub.js',
  './js/features/product-details.js',
  './js/features/cart.js',
  './js/features/checkout.js',
  './js/features/products.js',
  './js/features/profile.js',
  './js/features/auth.js',
  './js/features/chat.js',
  './js/features/formValidation.js',
  './js/features/reviews.js',
  './js/features/compare.js',
  './js/features/home.js',
  './js/features/admin.js',
  './js/quickview.js',
  './js/animations.js',
  './js/map.js',
  './js/scrollTop.js',
  './js/slider.js',
  './js/wishlist.js',
  './html/404.html',
  './html/about.html',
  './html/admin.html',
  './html/careers.html',
  './html/cart.html',
  './html/categories.html',
  './html/category.html',
  './html/checkout.html',
  './html/compare.html',
  './html/contact.html',
  './html/deals.html',
  './html/faq.html',
  './html/forgot-password.html',
  './html/login.html',
  './html/order-success.html',
  './html/orders.html',
  './html/privacy.html',
  './html/product-details.html',
  './html/products.html',
  './html/profile.html',
  './html/refund.html',
  './html/register.html',
  './html/shipping.html',
  './html/store-locator.html',
  './html/terms.html',
  './html/wishlist.html',
  './assets/icons/icon-192x192.png',
  './assets/icons/icon-512x512.png',
  './assets/icons/icon-maskable-512x512.png',
  './assets/logo/logo.png',
  './assets/groceries/aavin_milk_pocket_1785475055043.webp',
  './assets/groceries/cooking_oil_1785475077047.webp',
  './assets/groceries/generic_cooking_oil_1785475688824.webp',
  './assets/groceries/generic_ghee_jar_1785475709149.webp',
  './assets/groceries/generic_milk_pouch_1785475678198.webp',
  './assets/groceries/generic_paneer_1785475698699.webp',
  './assets/groceries/generic_yellow_chips_bag_1785475666621.webp',
  './assets/groceries/ghee_jar_1785475096874.webp',
  './assets/groceries/lays_chips_1785475066333.webp',
  './assets/groceries/paneer_block_1785475087063.webp'
];

self.addEventListener('install', event => {
  self.skipWaiting();
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then(cache => {
        return Promise.allSettled(
          urlsToCache.map(url =>
            cache.add(url).catch(err => {
              console.warn(`[SW] Failed to cache ${url}:`, err);
            })
          )
        );
      })
  );
});

self.addEventListener('fetch', event => {
  // Only intercept HTTP/S requests (avoids chrome-extension:// schemes etc.)
  if (!event.request.url.startsWith('http')) return;

  const isCodeAsset = event.request.url.match(/\.(html|css|js)$/) || event.request.url === self.location.origin || event.request.url.endsWith('/');
  
  if (isCodeAsset) {
    // Network-first strategy for code assets
    event.respondWith(
      fetch(event.request)
        .then(response => {
          if (response && response.status === 200 && response.type === 'basic') {
            const responseToCache = response.clone();
            caches.open(CACHE_NAME).then(cache => {
              cache.put(event.request, responseToCache);
            });
          }
          return response;
        })
        .catch(() => {
          return caches.match(event.request);
        })
    );
  } else {
    // Cache-first strategy for images, fonts and other assets
    event.respondWith(
      caches.match(event.request)
        .then(response => {
          if (response) {
            return response;
          }
          return fetch(event.request).then(response => {
            if (response && response.status === 200) {
              const responseToCache = response.clone();
              caches.open(CACHE_NAME).then(cache => {
                if (event.request.url.startsWith(self.location.origin)) {
                  cache.put(event.request, responseToCache);
                }
              });
            }
            return response;
          });
        })
    );
  }
});

self.addEventListener('activate', event => {
  const cacheWhitelist = [CACHE_NAME];
  event.waitUntil(
    caches.keys().then(cacheNames => {
      return Promise.all(
        cacheNames.map(cacheName => {
          if (cacheWhitelist.indexOf(cacheName) === -1) {
            return caches.delete(cacheName);
          }
        })
      );
    }).then(() => self.clients.claim())
  );
});
