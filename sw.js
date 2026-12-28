// ONE CLICK ASIA 오프라인 저장. ONE CLICK KOREA sw.mjs의 원칙(저장된 것 먼저, 버전마다 새 저장소)을 가져왔다.
const CACHE = 'ocp-v1.0';
const CORE = ["./","./index.html","./app.js","./app.css","./guide.json","./manifest.webmanifest","./img/cover.jpg","./img/poster.jpg","./icons/icon-192.png","./icons/icon-512.png"];
const PICS = []; // 사진은 앱이 준비된 뒤 천천히 저장한다
self.addEventListener('install', (e) => e.waitUntil(caches.open(CACHE).then((c) => c.addAll(CORE.map((u) => new Request(u, { cache: 'reload' })))).then(() => self.skipWaiting())));
self.addEventListener('activate', (e) => e.waitUntil(caches.keys().then((k) => Promise.all(k.filter((x) => x.startsWith('ocp-') && x !== CACHE).map((x) => caches.delete(x)))).then(() => self.clients.claim())));
self.addEventListener('message', (e) => {
  if (e.data?.type === 'version') e.ports?.[0]?.postMessage({ version: CACHE.slice(4) });
  if (e.data?.type === 'store') e.waitUntil((async () => {
    const n = self.navigator?.connection; if (n?.saveData || /2g/.test(n?.effectiveType ?? '')) return;
    const c = await caches.open(CACHE); for (const u of PICS) if (!await c.match(u)) await c.add(u).catch(() => {});
  })());
});
self.addEventListener('fetch', (e) => {
  const r = e.request, u = new URL(r.url);
  if (r.method !== 'GET' || u.origin !== location.origin || u.pathname.endsWith('/version.json')) return; // 다른 사이트의 응답은 저장하지 않는다
  e.respondWith((async () => {
    const c = await caches.open(CACHE), hit = await c.match(r, { ignoreSearch: true });
    if (hit) return hit;
    try { const res = await fetch(r); if (res.status === 200 && PICS.some((p) => u.pathname.endsWith(p.slice(1)))) c.put(r, res.clone()); return res; }
    catch { return r.mode === 'navigate' ? (await c.match('./index.html')) ?? Response.error() : Response.error(); }
  })());
});
