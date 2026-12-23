/* Офлайн-кэш игры «К звёздам!».
   Пока интернет не нужен вообще: все файлы лежат рядом с игрой.
   Кэш нужен, чтобы установленное приложение открывалось без сети. */
const CACHE_NAME = 'k-zvezdam-v1';

const FILES = [
  './',
  './index.html',
  './manifest.webmanifest',
  './icons/icon-192.png',
  './icons/icon-512.png',
  './icons/icon-maskable-512.png',
  './icons/icon-180.png',
  './icons/icon-144.png',
  './icons/icon-96.png'
];

// Кладём файлы в кэш при установке приложения
self.addEventListener('install', function (event) {
  event.waitUntil(
    caches.open(CACHE_NAME).then(function (cache) {
      return cache.addAll(FILES);
    }).then(function () {
      return self.skipWaiting();
    })
  );
});

// Убираем старые версии кэша при обновлении
self.addEventListener('activate', function (event) {
  event.waitUntil(
    caches.keys().then(function (names) {
      return Promise.all(names.map(function (name) {
        return name === CACHE_NAME ? null : caches.delete(name);
      }));
    }).then(function () {
      return self.clients.claim();
    })
  );
});

// Сначала пробуем сеть, а если её нет — отдаём файл из кэша.
// Так игра работает офлайн, но при обновлении файлов подтягивает свежие.
self.addEventListener('fetch', function (event) {
  if (event.request.method !== 'GET') {
    return;
  }
  event.respondWith(
    fetch(event.request).then(function (response) {
      const copy = response.clone();
      caches.open(CACHE_NAME).then(function (cache) {
        cache.put(event.request, copy).catch(function () {});
      });
      return response;
    }).catch(function () {
      return caches.match(event.request).then(function (cached) {
        return cached || caches.match('./index.html');
      });
    })
  );
});
