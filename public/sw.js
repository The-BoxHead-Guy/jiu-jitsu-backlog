/* Hand-written service worker for the offline shell.
 * Bump CACHE_VERSION whenever the precache list or caching strategy changes. */
const CACHE_VERSION = "v3";
const SHELL_CACHE = `jjb-shell-${CACHE_VERSION}`;
const RUNTIME_CACHE = `jjb-runtime-${CACHE_VERSION}`;
const CURRENT_CACHES = new Set([SHELL_CACHE, RUNTIME_CACHE]);

const SHELL_ASSETS = [
  "/offline.html",
  "/manifest.webmanifest",
  "/icons/icon-192.png",
  "/icons/icon-512.png",
  "/icons/icon-maskable-192.png",
  "/icons/icon-maskable-512.png",
  "/icons/apple-touch-icon.png",
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches
      .open(SHELL_CACHE)
      .then((cache) => cache.addAll(SHELL_ASSETS))
      .then(() => self.skipWaiting()),
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys.filter((key) => !CURRENT_CACHES.has(key)).map((key) => caches.delete(key)),
        ),
      )
      .then(() => self.clients.claim()),
  );
});

function isCacheable(response) {
  if (!response || response.status === 206) return false;
  const contentType = response.headers.get("content-type") || "";
  if (contentType.includes("application/json")) return false;
  return response.ok || response.type === "opaque";
}

async function networkFirstNavigation(request) {
  const cache = await caches.open(SHELL_CACHE);
  try {
    const response = await fetch(request);
    if (isCacheable(response)) await cache.put(request, response.clone());
    return response;
  } catch {
    const cached = await cache.match(request);
    if (cached) return cached;
    const offline = await cache.match("/offline.html");
    return offline || Response.error();
  }
}

async function cacheFirst(request) {
  const cache = await caches.open(RUNTIME_CACHE);
  const cached = await cache.match(request);
  if (cached) return cached;
  try {
    const response = await fetch(request);
    if (isCacheable(response)) await cache.put(request, response.clone());
    return response;
  } catch {
    return Response.error();
  }
}

async function staleWhileRevalidate(request, event) {
  return caches.open(RUNTIME_CACHE).then(async (cache) => {
    const cached = await caches.match(request);
    const network = fetch(request)
      .then(async (response) => {
        if (isCacheable(response)) await cache.put(request, response.clone());
        return response;
      })
      .catch(() => undefined);

    if (cached) {
      event.waitUntil(network);
      return cached;
    }
    return (await network) || Response.error();
  });
}

function isRuntimeAsset(url) {
  if (url.origin === self.location.origin) {
    return url.pathname.startsWith("/icons/");
  }
  return (
    url.hostname === "fonts.googleapis.com" ||
    url.hostname === "fonts.gstatic.com" ||
    url.hostname === "i.ytimg.com"
  );
}

self.addEventListener("fetch", (event) => {
  const { request } = event;

  // Mutations, server functions, JSON and the worker itself never enter Cache Storage.
  if (request.method !== "GET") return;

  const url = new URL(request.url);
  if (url.origin === self.location.origin) {
    if (url.pathname.startsWith("/_serverFn/") || url.pathname === "/sw.js") return;
    if (url.pathname.endsWith(".json")) return;
  }

  if (request.mode === "navigate") {
    event.respondWith(networkFirstNavigation(request));
    return;
  }

  if (url.origin === self.location.origin && url.pathname.startsWith("/assets/")) {
    event.respondWith(cacheFirst(request));
    return;
  }

  if (isRuntimeAsset(url)) {
    event.respondWith(staleWhileRevalidate(request, event));
  }
});
