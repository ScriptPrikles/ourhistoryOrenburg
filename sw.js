// sw.js — версия 2.0 с автообновлением
const CACHE_VERSION = 'v2.0.0'; // МЕНЯЙ ПРИ КАЖДОМ ОБНОВЛЕНИИ!
const CACHE_NAME = `albert-vasilisa-${CACHE_VERSION}`;

// Что кэшировать (HTML НЕ кэшируем — он часто меняется!)
const STATIC_ASSETS = [
  '/ourhistoryOrenburg/',
  '/ourhistoryOrenburg/manifest.json',
  '/ourhistoryOrenburg/icons/icon-192x192.png',
  '/ourhistoryOrenburg/icons/icon-512x512.png'
];

// Установка — кэшируем статику
self.addEventListener('install', (event) => {
  self.skipWaiting(); // Сразу активируем новую версию
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      return cache.addAll(STATIC_ASSETS).catch(() => {
        // Если что-то не закэшировалось — не страшно
        console.warn('Не все файлы закэшированы');
      });
    })
  );
});

// Активация — удаляем старые кэши
self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((cacheNames) => {
      return Promise.all(
        cacheNames
          .filter((name) => name !== CACHE_NAME && name.startsWith('albert-vasilisa-'))
          .map((name) => {
            console.log('🗑️ Удаляем старый кэш:', name);
            return caches.delete(name);
          })
      );
    }).then(() => self.clients.claim()) // Применяем ко всем вкладкам сразу
  );
});

// Обработка запросов — HTML всегда свежий, остальное из кэша
self.addEventListener('fetch', (event) => {
  const url = new URL(event.request.url);
  
  // HTML-страницы — всегда из сети (network first)
  if (event.request.headers.get('accept')?.includes('text/html')) {
    event.respondWith(
      fetch(event.request)
        .then((response) => {
          // Кэшируем успешный ответ
          if (response && response.status === 200) {
            const clone = response.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(event.request, clone));
          }
          return response;
        })
        .catch(() => caches.match(event.request)) // Фолбэк на кэш если нет сети
    );
    return;
  }

  // Остальное — cache first
  event.respondWith(
    caches.match(event.request).then((response) => {
      return response || fetch(event.request).then((response) => {
        if (response && response.status === 200 && url.origin === location.origin) {
          const clone = response.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(event.request, clone));
        }
        return response;
      });
    })
  );
});

// Обработка сообщений от страницы (принудительное обновление)
self.addEventListener('message', (event) => {
  if (event.data === 'SKIP_WAITING') {
    self.skipWaiting();
  }
});