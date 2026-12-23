/* سكينة — offline cache */
var CACHE = 'panic-v1';
var CORE = [
  './',
  'index.html',
  'app.css',
  'manifest.webmanifest',
  'js/core.js',
  'js/views.js',
  'js/book.js',
  'js/boot.js',
  'data/days.json',
  'data/lessons.json',
  'data/assessment.json',
  'data/emergency.json',
  'data/book_panic_text.json',
  'assets/fonts/Tajawal-Regular.ttf',
  'assets/fonts/Tajawal-Medium.ttf',
  'assets/fonts/Tajawal-Bold.ttf',
  'assets/img/portrait.jpg',
  'assets/img/icon-192.png',
  'book/cover.jpg'
];

self.addEventListener('install', function (e) {
  e.waitUntil(caches.open(CACHE).then(function (c) {
    return Promise.all(CORE.map(function (u) {
      return c.add(u).catch(function () {});
    }));
  }).then(function () { return self.skipWaiting(); }));
});

self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (keys) {
    return Promise.all(keys.filter(function (k) { return k.indexOf('panic-') === 0 && k !== CACHE; })
      .map(function (k) { return caches.delete(k); }));
  }).then(function () { return self.clients.claim(); }));
});

self.addEventListener('fetch', function (e) {
  var req = e.request;
  if (req.method !== 'GET') return;
  e.respondWith(
    caches.match(req).then(function (hit) {
      if (hit) return hit;
      return fetch(req).then(function (res) {
        if (res && res.status === 200 && res.type !== 'opaque') {
          var copy = res.clone();
          caches.open(CACHE).then(function (c) { c.put(req, copy); });
        }
        return res;
      }).catch(function () {
        return caches.match('index.html');
      });
    })
  );
});
