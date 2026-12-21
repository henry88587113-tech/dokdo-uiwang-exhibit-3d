// 독도사랑회 의왕지회 3D 디지털 전시관 — 서비스 워커 (PWA 설치 + network-first)
// · GitHub Pages 하위 경로(/dokdo-uiwang-exhibit-3d/)에서도 스코프가 정확히 맞도록 모든 경로를 상대 경로로 씁니다.
// · HTML·CSS·JS(앱 껍데기)는 항상 네트워크 우선(no-cache 재검증) → 오프라인일 때만 캐시 사용.
// · 이미지·외부 요청은 서비스 워커가 가로채지 않습니다.
const VERSION = 'dokdo-exhibit-v6-2026-12-21-landscape1';
const V = '20261221-landscape1';
const CORE = [
  './',
  './index.html',
  `./css/style.css?v=${V}`,
  `./js/app.js?v=${V}`,
  `./js/core/ui.js?v=${V}`,
  `./js/core/i18n.js?v=${V}`,
  `./js/core/store.js?v=${V}`,
  `./js/core/pwa.js?v=${V}`,
  `./js/core/error-reporter.js?v=${V}`,
  `./js/core/excel.js?v=${V}`,
  `./js/core/ytthumb.js?v=${V}`,
  `./js/core/action-queue.js?v=${V}`,
  `./js/core/control-mode.js?v=${V}`,
  `./js/core/webgl-fallback.js?v=${V}`,
  `./js/data/i18n-dict.js?v=${V}`,
  `./js/data/content.js?v=${V}`,
  `./js/data/vmove-commands.js?v=${V}`,
  `./js/screens/home.js?v=${V}`,
  `./js/screens/common.js?v=${V}`,
  `./js/screens/exhibit.js?v=${V}`,
  `./js/screens/video.js?v=${V}`,
  `./js/screens/guestbook.js?v=${V}`,
  `./js/screens/certificate.js?v=${V}`,
  `./js/screens/admin.js?v=${V}`,
  `./js/three/hall3d.js?v=${V}`,
  './manifest.webmanifest',
  './assets/icon-192.png',
  './assets/icon-512.png',
];
const CORE_PATHS = new Set(CORE.map((p) => new URL(p, self.location.href).pathname));
const SCOPE_PATH = new URL('./', self.location.href).pathname;

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(VERSION)
      .then((cache) => Promise.all(CORE.map((u) => cache.add(new Request(new URL(u, self.location.href).href, { cache: 'reload' })).catch(() => {}))))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) => Promise.all(keys.filter((k) => k !== VERSION).map((k) => caches.delete(k)))).then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;
  const isNav = req.mode === 'navigate' && url.pathname.startsWith(SCOPE_PATH);
  const isAppCode = url.pathname.startsWith(SCOPE_PATH + 'js/') || url.pathname.startsWith(SCOPE_PATH + 'css/');
  const isCore = isNav || CORE_PATHS.has(url.pathname) || isAppCode;
  if (!isCore) return;
  event.respondWith(
    fetch(req, CORE_PATHS.has(url.pathname) || isNav ? { cache: 'no-cache' } : undefined).then((res) => {
      if (res && res.ok) { const copy = res.clone(); caches.open(VERSION).then((c) => c.put(req, copy)).catch(() => {}); }
      return res;
    }).catch(() => caches.match(req)
      .then((hit) => hit || caches.match(req, { ignoreSearch: true }))
      .then((hit) => hit || (isNav ? caches.match('./index.html') : undefined)))
  );
});
