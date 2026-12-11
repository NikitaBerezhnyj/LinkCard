// Must match CARD in public/sw.js.
export const CARD_CACHE = "card-v1";

function tellWorker(message: { type: string; path?: string }) {
  navigator.serviceWorker?.ready.then(registration => registration.active?.postMessage(message));
}

export function keepOfflineCard(username: string) {
  tellWorker({ type: "keep-card", path: `/users/${username}` });
}

export function forgetOfflineCard() {
  tellWorker({ type: "forget-card" });
}

export async function findOfflineCard() {
  if (!("caches" in window) || !(await caches.has(CARD_CACHE))) return null;
  const requests = await (await caches.open(CARD_CACHE)).keys();
  const page = requests
    .map(request => new URL(request.url).pathname)
    .find(path => path.startsWith("/users/"));
  return page ?? null;
}
