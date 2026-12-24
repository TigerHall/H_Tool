/* H_Tool Service Worker：在线优先拿最新，离线回退缓存 */
var CACHE = 'htool-v5';
var CORE = [
  './', './index.html', './manifest.webmanifest',
  './assets/favicon.ico', './assets/favicon.png', './assets/favicon.webp', './assets/favicon.svg',
  './assets/favicon-192.png',
  './assets/tides-logo.png', './assets/wzhky-logo.svg',
  './assets/vendor/pdf-lib.min.js', './assets/vendor/pdf.min.js', './assets/vendor/pdf.worker.min.js',
  './page/print.html', './page/booklet.html', './page/watermark.html', './page/pdf-hd.html',
  './page/drone.html', './page/adcp.html', './page/favicon.html', './page/nas.html'
];

self.addEventListener('install', function (e) {
  e.waitUntil(caches.open(CACHE).then(function (c) { return c.addAll(CORE); }).then(function () { return self.skipWaiting(); }));
});

self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (keys) {
    return Promise.all(keys.filter(function (k) { return k !== CACHE; }).map(function (k) { return caches.delete(k); }));
  }).then(function () { return self.clients.claim(); }));
});

self.addEventListener('fetch', function (e) {
  var req = e.request;
  if (req.method !== 'GET') return;
  if (new URL(req.url).origin !== self.location.origin) return;
  e.respondWith(
    fetch(req).then(function (res) {
      if (res && res.status === 200 && res.type === 'basic') {
        var copy = res.clone();
        caches.open(CACHE).then(function (c) { c.put(req, copy); });
      }
      return res;
    }).catch(function () {
      return caches.match(req).then(function (hit) {
        return hit || (req.mode === 'navigate' ? caches.match('./index.html') : Response.error());
      });
    })
  );
});
