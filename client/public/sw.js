const OFFLINE = "offline-v1";
const CARD = "card-v1";
const OFFLINE_URL = "/offline";
const STATIC = /\/_next\/static\/[^"'\s\\<>]+/g;
const CSS_STATIC = /\/_next\/static\/[^"'\s)\\]+/g;

async function store(cache, url) {
  const absolute = new URL(url, location.href);
  const sameOrigin = absolute.origin === location.origin;
  try {
    const response = await fetch(absolute, { mode: sameOrigin ? "same-origin" : "no-cors" });
    if (response.ok || response.type === "opaque") await cache.put(absolute, response);
  } catch {
    // One missing file must not stop the rest from being stored.
  }
}

// A page is stored with its styles, fonts, scripts and images, so it opens and works without a network.
async function storePage(name, path, { replace }) {
  const page = await fetch(path);
  if (!page.ok) throw new Error(`${path} ${page.status}`);
  const html = (await page.clone().text()).replaceAll("&amp;", "&").replaceAll("&quot;", '"');

  if (replace) await caches.delete(name);
  const cache = await caches.open(name);
  await cache.put(path, page);

  const assets = new Set(html.match(STATIC));
  for (const match of html.matchAll(/<img[^>]*?\ssrc="([^"]+)"|url\(["']?([^"')]+)/g)) {
    assets.add(match[1] ?? match[2]);
  }
  for (const url of [...assets].filter(url => url.endsWith(".css"))) {
    const css = await (await fetch(url)).text();
    css.match(CSS_STATIC)?.forEach(font => assets.add(font));
  }
  await Promise.all([...assets].map(url => store(cache, url)));
}

self.addEventListener("install", event => {
  event.waitUntil(
    storePage(OFFLINE, OFFLINE_URL, { replace: false }).then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", event => {
  event.waitUntil(
    caches
      .keys()
      .then(keys =>
        Promise.all(
          keys.filter(key => key !== OFFLINE && key !== CARD).map(key => caches.delete(key))
        )
      )
      .then(() => self.clients.claim())
  );
});

// The dashboard asks for the owner's card to be kept, and for it to be dropped when they log out.
self.addEventListener("message", event => {
  const { type, path } = event.data ?? {};
  if (type === "keep-card" && /^\/users\/[^/]+$/.test(path)) {
    event.waitUntil(storePage(CARD, path, { replace: true }).catch(() => {}));
  } else if (type === "forget-card") {
    event.waitUntil(caches.delete(CARD));
  }
});

self.addEventListener("fetch", event => {
  const { request } = event;
  if (request.method !== "GET") return;

  if (request.mode === "navigate") {
    event.respondWith(
      fetch(request).catch(
        async () =>
          (await caches.match(request, { ignoreSearch: true })) ?? caches.match(OFFLINE_URL)
      )
    );
  } else {
    event.respondWith(caches.match(request).then(hit => hit ?? fetch(request)));
  }
});
