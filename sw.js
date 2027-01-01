/* ==========================================================================
 * ORBIT-2D EDU · Service Worker
 * --------------------------------------------------------------------------
 *  - 캐시 이름: orbit2d-v1.0.0 (배포할 때마다 VERSION을 올리세요)
 *  - HTML(navigate): network-first (3초 타임아웃) → 실패 시 ./index.html 캐시 폴백
 *  - 아이콘·manifest 등 정적 자산: cache-first (없으면 네트워크 → 캐시에 저장)
 *  - 제외: GET 이외 메서드, 교차 출처(로컬 AI 프록시 등), 경로에 /api/ 포함, sw.js 자체
 *  - activate: 같은 접두사(orbit2d-)의 옛 캐시 정리 + clients.claim()
 *  - 업데이트: 페이지가 'SKIP_WAITING' 메시지를 보내면 skipWaiting()
 * ========================================================================== */
'use strict';

const VERSION = '1.0.0';
const CACHE_PREFIX = 'orbit2d-';
const CACHE_NAME = CACHE_PREFIX + 'v' + VERSION;
const NETWORK_TIMEOUT_MS = 3000;

// 설치 시 미리 캐시하는 코어 자산 (모두 ../www 기준 상대 경로)
const CORE_ASSETS = [
  './index.html',
  './manifest.webmanifest',
  './icons/icon-192.png',
  './icons/icon-512.png',
  './icons/icon-maskable-512.png',
  './icons/favicon.ico'
];

/* ───────────────────────────── install ───────────────────────────── */
self.addEventListener('install', (event) => {
  // skipWaiting()은 여기서 부르지 않는다. 새 버전이 준비되면 페이지가
  // "새 버전이 있어요 · 새로고침" 배너를 띄우고, 사용자가 누를 때만 SKIP_WAITING을 보낸다.
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) =>
      cache.addAll(
        CORE_ASSETS.map((url) => new Request(url, { cache: 'reload' }))
      )
    )
  );
});

/* ───────────────────────────── activate ───────────────────────────── */
self.addEventListener('activate', (event) => {
  event.waitUntil(
    (async () => {
      const keys = await caches.keys();
      await Promise.all(
        keys
          .filter((key) => key.startsWith(CACHE_PREFIX) && key !== CACHE_NAME)
          .map((key) => caches.delete(key))
      );
      await self.clients.claim();
    })()
  );
});

/* ───────────────────────────── message ───────────────────────────── */
self.addEventListener('message', (event) => {
  const data = event.data;
  if (data === 'SKIP_WAITING' || (data && data.type === 'SKIP_WAITING')) {
    self.skipWaiting();
  }
});

/* ───────────────────────────── fetch ───────────────────────────── */
self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;

  let url;
  try {
    url = new URL(req.url);
  } catch (_) {
    return;
  }

  // 교차 출처(로컬 AI 프록시 등)는 그대로 통과
  if (url.origin !== self.location.origin) return;
  // API 경로는 캐시하지 않고 그대로 통과
  if (url.pathname.indexOf('/api/') !== -1) return;
  // 서비스 워커 스크립트 자체는 캐시하지 않는다
  if (url.pathname.endsWith('/sw.js')) return;

  if (req.mode === 'navigate') {
    event.respondWith(networkFirstDocument(req));
    return;
  }
  event.respondWith(cacheFirst(req));
});

async function networkFirstDocument(req) {
  const cache = await caches.open(CACHE_NAME);
  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), NETWORK_TIMEOUT_MS);
    let res;
    try {
      res = await fetch(req.url, {
        cache: 'no-cache',
        credentials: 'same-origin',
        signal: controller.signal
      });
    } finally {
      clearTimeout(timer);
    }
    if (res && res.ok) {
      // 최신 HTML을 ./index.html 키로 덮어써 오프라인 폴백에 사용
      cache.put('./index.html', res.clone()).catch(() => {});
      return res;
    }
  } catch (_) {
    /* 오프라인 / 타임아웃 / 네트워크 오류 → 캐시 폴백 */
  }

  const cached = await cache.match('./index.html');
  if (cached) return cached;

  return new Response(
    '<!doctype html><html lang="ko"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">' +
      '<title>ORBIT-2D EDU · 오프라인</title>' +
      '<body style="margin:0;display:grid;place-items:center;min-height:100vh;background:#050912;color:#e9f1fc;font-family:sans-serif;text-align:center;padding:24px">' +
      '<div><h1 style="font-size:18px">오프라인 상태입니다</h1>' +
      '<p style="color:#9db1cb;font-size:13px">저장된 앱 화면이 아직 없습니다. 평소 네트워크에서 한 번 열어 두면 오프라인에서도 실행됩니다.</p></div>',
    { status: 503, headers: { 'Content-Type': 'text/html; charset=utf-8' } }
  );
}

async function cacheFirst(req) {
  const cache = await caches.open(CACHE_NAME);
  const cached = await cache.match(req);
  if (cached) return cached;

  try {
    const res = await fetch(req);
    if (res && res.ok && res.type === 'basic') {
      cache.put(req, res.clone()).catch(() => {});
    }
    return res;
  } catch (_) {
    return Response.error();
  }
}
