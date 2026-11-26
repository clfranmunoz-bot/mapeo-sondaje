// Service worker: guarda la app en el teléfono para abrirla sin señal.
// Se piden con cache «reload» para no guardar una copia vieja de la caché HTTP del navegador.
// Para publicar cambios de index.html, subir la versión: el SW nuevo reemplaza la caché vieja.
var CACHE = 'mapeo-v8';
var SHELL = ['./', 'index.html', 'manifest.webmanifest', 'icono.svg', 'icono-192.png', 'icono-512.png'];

self.addEventListener('install', function (e) {
  e.waitUntil(caches.open(CACHE).then(function (c) { return c.addAll(SHELL.map(function (u) { return new Request(u, { cache: "reload" }); })); }).then(function () { return self.skipWaiting(); }));
});

self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (ks) {
    return Promise.all(ks.filter(function (k) { return k != CACHE; }).map(function (k) { return caches.delete(k); }));
  }).then(function () { return self.clients.claim(); }));
});

// Cache-first solo para la app misma; el API (otro origen) y los POST pasan directo a la red.
self.addEventListener('fetch', function (e) {
  if (e.request.method != 'GET' || new URL(e.request.url).origin != location.origin) return;
  e.respondWith(caches.match(e.request, { ignoreSearch: true }).then(function (r) { return r || fetch(e.request); }));
});
