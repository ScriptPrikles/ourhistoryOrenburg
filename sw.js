   const CACHE_NAME = 'albert-vasilisa-v1';
   const BASE_URL = '/ourhistoryOrenburg/';

   self.addEventListener('install', (e) => {
     e.waitUntil(
       caches.open(CACHE_NAME).then((cache) => {
         return cache.addAll([
           BASE_URL,
           BASE_URL + 'index.html',
           BASE_URL + 'manifest.json'
         ]);
       })
     );
     self.skipWaiting();
   });

   self.addEventListener('fetch', (e) => {
     e.respondWith(
       caches.match(e.request).then((response) => {
         return response || fetch(e.request);
       })
     );
   });