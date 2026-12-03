/* Service Worker — เก็บไฟล์หน้าเว็บไว้เปิดเร็วและเปิดได้แม้สัญญาณอ่อน
 * ข้อมูลสายทาง/งานซ่อมมาจากเซิร์ฟเวอร์เสมอ (ไม่ถูกแคช) */
const VERSION = 'rd-v6.1.1';
const SHELL = ['./', 'index.html', 'app.js', 'config.js', 'manifest.json',
               'icons/icon-192.png', 'icons/icon-512.png', 'icons/apple-touch-icon.png'];

self.addEventListener('install', function (e) {
  // แคชทีละไฟล์ ถ้าไฟล์ใดหาย (404) การติดตั้ง Service Worker จะไม่ล้มเหลวทั้งชุด
  e.waitUntil(caches.open(VERSION).then(function (c) {
    return Promise.all(SHELL.map(function (u) { return c.add(u).catch(function () {}); }));
  }).then(function () { return self.skipWaiting(); }));
});

self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (keys) {
    return Promise.all(keys.filter(function (k) { return k !== VERSION; })
      .map(function (k) { return caches.delete(k); }));
  }).then(function () { return self.clients.claim(); }));
});

self.addEventListener('fetch', function (e) {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);

  // ไม่แคช API ของ Google และแผนที่ย่อย (tiles)
  if (/(^|\.)google\.com$|googleusercontent\.com$/.test(url.hostname) && url.hostname !== 'fonts.googleapis.com') return;
  if (/tile\.openstreetmap\.org$|arcgisonline\.com$/.test(url.hostname)) return;

  if (url.origin === location.origin) {
    // ไฟล์ของแอป: ลองเครือข่ายก่อน (ได้เวอร์ชันใหม่เสมอ) ถ้าไม่ได้ใช้แคช
    e.respondWith(fetch(req).then(function (res) {
      const copy = res.clone();
      caches.open(VERSION).then(function (c) { c.put(req, copy); });
      return res;
    }).catch(function () {
      return caches.match(req, { ignoreSearch: true }).then(function (m) {
        return m || caches.match('index.html');
      });
    }));
    return;
  }

  // ไลบรารี/ฟอนต์จาก CDN: ใช้แคชก่อน แล้วอัปเดตเบื้องหลัง
  e.respondWith(caches.match(req).then(function (hit) {
    const net = fetch(req).then(function (res) {
      if (res && (res.status === 200 || res.type === 'opaque')) {
        const copy = res.clone();
        caches.open(VERSION).then(function (c) { c.put(req, copy); });
      }
      return res;
    }).catch(function () { return hit; });
    return hit || net;
  }));
});
