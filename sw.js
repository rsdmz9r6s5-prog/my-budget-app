
"use strict";

const CACHE_NAME = "my-budget-pwa-v16-icons";
const APP_FILES = [
  "./",
  "./index.html",
  "./manifest.json",
  "./icon.svg", "./design-icon.svg", "./icon-180.png", "./icon-192.png", "./icon-512.png",
  "./privacy.html", "./terms.html", "./install.html"
];

self.addEventListener("install", event => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then(cache => cache.addAll(APP_FILES))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", event => {
  event.waitUntil(
    caches.keys()
      .then(keys => Promise.all(
        keys
          .filter(key =>
            key.startsWith("my-budget-pwa-") &&
            key !== CACHE_NAME
          )
          .map(key => caches.delete(key))
      ))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", event => {
  const request = event.request;

  if (request.method !== "GET") return;

  const url = new URL(request.url);

  if (url.origin !== self.location.origin) return;

  const root = new URL("./", self.registration.scope);
  const home = url.pathname === root.pathname || url.pathname === new URL("index.html", root).pathname;
  if (/\/preview-[^/]+\.html$/.test(url.pathname)) return;
  if (request.mode === "navigate") {
    event.respondWith(
      fetch(request)
        .then(response => {
          if (response.ok) {
            const copy = response.clone();
            event.waitUntil(caches.open(CACHE_NAME)
              .then(cache => cache.put(home ? "./index.html" : request, copy)).catch(()=>{}));
          }
          return response;
        })
        .catch(async () => {
          const cache=await caches.open(CACHE_NAME);
          return (home ? await cache.match("./index.html") : await cache.match(request)) || Response.error();
        })
    );
    return;
  }

  event.respondWith(
    caches.open(CACHE_NAME).then(cache=>cache.match(request)).then(cached => {
      if (cached) return cached;

      return fetch(request).then(response => {
        if (response.ok) {
          const copy = response.clone();
          event.waitUntil(caches.open(CACHE_NAME)
            .then(cache => cache.put(request, copy)).catch(()=>{}));
        }
        return response;
      });
    })
  );
});
