// Very small service worker: cache shell
const CACHE_NAME = 'bp-app-v1';
const FILES = ['/', '/index.html', '/css/style.css', '/js/app.js', '/manifest.json'];
self.addEventListener('install', evt=>{ evt.waitUntil(caches.open(CACHE_NAME).then(c=>c.addAll(FILES))); self.skipWaiting(); });
self.addEventListener('activate', evt=>{ evt.waitUntil(clients.claim()); });
self.addEventListener('fetch', evt=>{ evt.respondWith(caches.match(evt.request).then(r=>r||fetch(evt.request))); });
