/* Ad Orientem · v1.2 offline worker (v1.3A: + "catena" and "guides" packs; Catena chunks are also kept in their own verified cache).
   Core screens are cached when the app is installed; the other packs (Mass propers, Formation, Atlas, Sacred art)
   are added or removed from Settings, which writes them to the same Cache Storage. Nothing about the user is cached
   or sent: only the app's own files, same origin, GET. The pack list is offline-packs.json (tools/build_offline_packs.py). */
"use strict";
const BASE = new URL(self.registration.scope);
const CORE = "ao-core-";
const PACK = "ao-pack-";
const MANIFEST = "offline-packs.json";
const VERSION="v1.3AB-integrated-1"; // rev: sw-swr-fast-v3 · rewritten by tools/build-web-preview.mjs so every release re-installs the worker

const SHELL_ALLOW = /(?:^|\/)(?:index\.html|mass-live\.html|mass\.html|prayers\.html|atlas\.html|formation\.html|door-router\.js|ao-embed\.js|ao\.css|mass-live-bridge\.js|manifest\.webmanifest)$/i;

async function manifest() {
  const r = await fetch(MANIFEST, { cache: "no-store" });
  if (!r.ok) throw new Error("offline-packs.json " + r.status);
  return r.json();
}

self.addEventListener("install", e => {
  e.waitUntil((async () => {
    try {
      const m = await manifest();
      const core = m.packs.find(p => p.id === "core");
      const c = await caches.open(CORE + m.version);
      // Lightweight install: precache only critical shell entries (<= 24) instead of 180 parallel fetches
      const shell = (core?.files || []).filter(f => SHELL_ALLOW.test(f)).slice(0, 24);
      for (let i = 0; i < shell.length; i += 8) {
        await Promise.all(shell.slice(i, i + 8).map(async f => {
          try {
            const res = await fetch(f, { cache: "no-store" });
            if (res.ok) await c.put(f, res);
          } catch {}
        }));
      }
      await c.put(MANIFEST, new Response(JSON.stringify(m), { headers: { "content-type": "application/json" } }));
    } catch {}
    await self.skipWaiting();
  })());
});

self.addEventListener("activate", e => {
  e.waitUntil((async () => {
    const m = await manifest().catch(() => null);
    for (const k of await caches.keys()) {
      if (k.startsWith("ao-bootstrap-") || (m && k.startsWith(CORE) && k !== CORE + m.version)) {
        await caches.delete(k);
      }
    }
    await self.clients.claim();
  })());
});

const isPage = req => req.mode === "navigate" || (req.headers.get("accept") || "").includes("text/html");
const isCode = p => /\.(?:js|mjs|css)$/i.test(p);

self.addEventListener("fetch", e => {
  const req = e.request, url = new URL(req.url);
  if (req.method !== "GET" || url.origin !== self.location.origin) return;
  if (url.pathname.endsWith("/" + MANIFEST)) return; // always from the network, so Settings sees updates
  if (isPage(req)) {
    // pages: network first with tight 900ms timeout, instant cache fallback on slow/offline links
    e.respondWith((async () => {
      try {
        const ctl = new AbortController(), t = setTimeout(() => ctl.abort(), 900);
        const r = await fetch(req, { signal: ctl.signal }); clearTimeout(t);
        if (r && r.ok) {
          const c = await caches.open(CORE + VERSION);
          c.put(req, r.clone()).catch(() => {});
        }
        return r;
      } catch (err) {
        return (await caches.match(req, { ignoreSearch: true })) || (await caches.match("./")) || Response.error();
      }
    })());
    return;
  }
  if (isCode(url.pathname)) {
    // scripts and stylesheets: stale-while-revalidate (0ms from cache, refreshes silently in background)
    e.respondWith((async () => {
      const cached = await caches.match(req, { ignoreSearch: true });
      const bg = fetch(req).then(r => {
        if (r && r.ok) {
          caches.open(CORE + VERSION).then(c => c.put(req, r.clone())).catch(() => {});
        }
        return r;
      }).catch(() => cached || Response.error());
      if (cached) {
        e.waitUntil(bg.catch(() => {}));
        return cached;
      }
      return bg;
    })());
    return;
  }
  // everything else: cache first, then the network
  e.respondWith((async () => (await caches.match(req, { ignoreSearch: true })) || fetch(req))());
});

self.addEventListener("message", e => {
  if (e.data && e.data.type === "ao-sw-status") e.source && e.source.postMessage({ type: "ao-sw-status", active: true });
});
