const CACHE = "offline-v1";
const OFFLINE_URL = "/offline";
const STATIC = "/_next/static/";

// The offline page must show with its styles and fonts, so everything it needs is stored at install.
async function storeOfflinePage() {
  const cache = await caches.open(CACHE);
  const page = await fetch(OFFLINE_URL);
  const html = await page.clone().text();
  await cache.put(OFFLINE_URL, page);

  const assets = new Set(html.match(/\/_next\/static\/[^"'\s\\<>]+/g));
  for (const url of [...assets].filter(url => url.endsWith(".css"))) {
    const css = await (await fetch(url)).text();
    css.match(/\/_next\/static\/[^"'\s)\\]+/g)?.forEach(font => assets.add(font));
  }
  await Promise.all([...assets].map(url => cache.add(url).catch(() => {})));
}

self.addEventListener("install", event => {
  event.waitUntil(storeOfflinePage().then(() => self.skipWaiting()));
});

self.addEventListener("activate", event => {
  event.waitUntil(
    caches
      .keys()
      .then(keys => Promise.all(keys.filter(key => key !== CACHE).map(key => caches.delete(key))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", event => {
  const { request } = event;
  const url = new URL(request.url);

  if (request.mode === "navigate") {
    event.respondWith(fetch(request).catch(() => caches.match(OFFLINE_URL)));
  } else if (url.origin === location.origin && url.pathname.startsWith(STATIC)) {
    event.respondWith(caches.match(request).then(hit => hit ?? fetch(request)));
  }
});
