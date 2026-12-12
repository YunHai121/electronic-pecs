const CACHE_NAME = 'e-pecs-v3.5';
const ASSETS = [
  './',
  './index.html',
  './css/style.css',
  './js/cards-data.js',
  './js/fx-engine.js',
  './js/pecs-training.js',
  './js/assessment.js',
  './js/app.js',
  './manifest.json'
];

self.addEventListener('install', (e) => {
  e.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(ASSETS))
  );
});

self.addEventListener('fetch', (e) => {
  e.respondWith(
    caches.match(e.request).then((res) => res || fetch(e.request))
  );
});
