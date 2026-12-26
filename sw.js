// Zip It Up: keeps a copy of the game in the browser so it opens without internet.
// Tries the internet first every time (so updates arrive at once); the saved copy is only for when that fails.
const CACHE = "zipitup-20261226000709";
const FILES = [
  "./",
  "index.html",
  "Build/ZipItUp-Web.data.unityweb",
  "Build/ZipItUp-Web.framework.js.unityweb",
  "Build/ZipItUp-Web.loader.js",
  "Build/ZipItUp-Web.wasm.unityweb",
  "TemplateData/favicon.ico",
  "TemplateData/fullscreen-button.png",
  "TemplateData/MemoryProfiler.png",
  "TemplateData/progress-bar-empty-dark.png",
  "TemplateData/progress-bar-empty-light.png",
  "TemplateData/progress-bar-full-dark.png",
  "TemplateData/progress-bar-full-light.png",
  "TemplateData/style.css",
  "TemplateData/unity-logo-dark.png",
  "TemplateData/unity-logo-light.png",
  "TemplateData/webgl-logo.png",
  "TemplateData/webmemd-icon.png",
  "StreamingAssets/chezino_intro.mp4",
  "StreamingAssets/online.txt"
];
self.addEventListener("install", e => {
  e.waitUntil(caches.open(CACHE).then(c => Promise.all(FILES.map(f => c.add(f).catch(() => {})))).then(() => self.skipWaiting()));
});
self.addEventListener("activate", e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k.startsWith("zipitup-") && k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});
self.addEventListener("fetch", e => {
  const req = e.request;
  if (req.method !== "GET" || new URL(req.url).origin !== self.location.origin) return;
  e.respondWith(fetch(req).then(res => {
    if (res && res.status === 200 && res.type === "basic") { const copy = res.clone(); caches.open(CACHE).then(c => c.put(req, copy)); }
    return res;
  }).catch(() => caches.open(CACHE).then(c => c.match(req, { ignoreSearch: true })
    .then(hit => hit || (req.mode === "navigate" ? c.match("index.html") : undefined))
    .then(hit => hit || Response.error()))));
});
