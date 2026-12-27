const SW_REVISION = "__MIQATAK_SW_REVISION__";
const SHELL_CACHE_PREFIX = "miqatak-shell-";
const SHELL_CACHE = `${SHELL_CACHE_PREFIX}${SW_REVISION}`;
const AUDIO_CACHE = "miqatak-audio-v1";
const FONT_CACHE = "miqatak-fonts-v1";

const NAVIGATION_TIMEOUT_MS = 3500;
const FALLBACK_SHELL_URLS = [
  "/",
  "/index.html",
  "/site.webmanifest",
  "/favicon.svg",
  "/splash.css",
  "/theme-init.js",
];

function isHtmlResponse(response) {
  const ct = response?.headers?.get("content-type") || "";
  return ct.toLowerCase().includes("text/html");
}

function isCacheableFullResponse(response) {
  return Boolean(response && response.ok && response.status === 200);
}

async function fetchWithTimeout(request, timeoutMs) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await fetch(request, { signal: controller.signal });
  } finally {
    clearTimeout(timer);
  }
}

async function precacheShell() {
  let urls = FALLBACK_SHELL_URLS;
  try {
    const manifestRes = await fetch("/precache-manifest.json", {
      cache: "no-store",
    });
    if (isCacheableFullResponse(manifestRes)) {
      const manifest = await manifestRes.json();
      if (Array.isArray(manifest?.assets) && manifest.assets.length > 0) {
        urls = manifest.assets;
      }
    }
  } catch {
    // Fall back to core shell URLs if manifest fetch is unavailable
  }

  const cache = await caches.open(SHELL_CACHE);
  await Promise.all(
    urls.map(async (url) => {
      try {
        const res = await fetch(new Request(url, { cache: "reload" }));
        if (isCacheableFullResponse(res)) {
          await cache.put(url, res);
        }
      } catch {
        // Skip individual non-critical precache failures without aborting install
      }
    }),
  );
}

async function cleanupOldShellCaches() {
  const keys = await caches.keys();
  await Promise.all(
    keys
      .filter(
        (key) =>
          key.startsWith(SHELL_CACHE_PREFIX) && key !== SHELL_CACHE,
      )
      .map((key) => caches.delete(key)),
  );
}

function parseByteRange(rangeHeader, totalLength) {
  const match = /^bytes=(\d*)-(\d*)$/i.exec(rangeHeader.trim());
  if (!match) return null;

  const [, startStr, endStr] = match;
  let start;
  let end;

  if (startStr === "" && endStr === "") return null;

  if (startStr === "") {
    const suffixLength = Number.parseInt(endStr, 10);
    if (!Number.isFinite(suffixLength) || suffixLength <= 0) return null;
    start = Math.max(0, totalLength - suffixLength);
    end = totalLength - 1;
  } else {
    start = Number.parseInt(startStr, 10);
    end =
      endStr === "" ? totalLength - 1 : Number.parseInt(endStr, 10);
  }

  if (
    !Number.isFinite(start) ||
    !Number.isFinite(end) ||
    start < 0 ||
    start >= totalLength ||
    end < start
  ) {
    return null;
  }

  return { start, end: Math.min(end, totalLength - 1) };
}

async function handleAudioRequest(request) {
  const url = new URL(request.url);
  const canonicalKey = new Request(`${url.origin}${url.pathname}`, {
    method: "GET",
  });
  const cache = await caches.open(AUDIO_CACHE);
  let cached = await cache.match(canonicalKey);

  if (!cached) {
    try {
      const networkRes = await fetch(canonicalKey);
      if (isCacheableFullResponse(networkRes) && !isHtmlResponse(networkRes)) {
        await cache.put(canonicalKey, networkRes.clone());
        cached = networkRes;
      } else if (networkRes) {
        return networkRes;
      }
    } catch {
      return new Response("Adhan audio unavailable offline.", {
        status: 503,
        statusText: "Service Unavailable",
        headers: { "Content-Type": "text/plain; charset=utf-8" },
      });
    }
  }

  if (!cached) {
    return new Response("Adhan audio unavailable offline.", {
      status: 503,
      statusText: "Service Unavailable",
      headers: { "Content-Type": "text/plain; charset=utf-8" },
    });
  }

  const rangeHeader = request.headers.get("range");
  if (!rangeHeader) {
    return cached;
  }

  const buffer = await cached.arrayBuffer();
  const total = buffer.byteLength;
  const parsed = parseByteRange(rangeHeader, total);

  if (!parsed) {
    return new Response(null, {
      status: 416,
      statusText: "Range Not Satisfiable",
      headers: { "Content-Range": `bytes */${total}` },
    });
  }

  const sliced = buffer.slice(parsed.start, parsed.end + 1);
  const headers = new Headers();
  headers.set(
    "Content-Type",
    cached.headers.get("content-type") || "audio/mpeg",
  );
  headers.set("Accept-Ranges", "bytes");
  headers.set("Content-Length", String(sliced.byteLength));
  headers.set("Content-Range", `bytes ${parsed.start}-${parsed.end}/${total}`);

  return new Response(sliced, {
    status: 206,
    statusText: "Partial Content",
    headers,
  });
}

async function handleNavigationRequest(request) {
  const shellCache = await caches.open(SHELL_CACHE);

  try {
    const networkRes = await fetchWithTimeout(request, NAVIGATION_TIMEOUT_MS);
    if (isCacheableFullResponse(networkRes) && isHtmlResponse(networkRes)) {
      await shellCache.put("/index.html", networkRes.clone());
    }
    return networkRes;
  } catch {
    const fallback =
      (await shellCache.match("/index.html")) ||
      (await caches.match("/index.html"));
    if (fallback) return fallback;

    return new Response(
      "<!doctype html><meta charset=utf-8><title>Miqatak Offline</title><p>Miqatak is currently offline. Reconnect once to finish caching the app shell.</p>",
      {
        status: 503,
        headers: { "Content-Type": "text/html; charset=utf-8" },
      },
    );
  }
}

async function handleStaticAssetRequest(request) {
  const shellCache = await caches.open(SHELL_CACHE);
  const cached = await shellCache.match(request);
  if (cached) return cached;

  try {
    const networkRes = await fetch(request);
    if (isCacheableFullResponse(networkRes) && !isHtmlResponse(networkRes)) {
      await shellCache.put(request, networkRes.clone());
    }
    return networkRes;
  } catch {
    return new Response("Offline asset unavailable.", {
      status: 503,
      headers: { "Content-Type": "text/plain; charset=utf-8" },
    });
  }
}

async function handleFontRequest(request, url) {
  const cache = await caches.open(FONT_CACHE);
  const cached = await cache.match(request);

  if (url.hostname === "fonts.gstatic.com") {
    if (cached) return cached;
    try {
      const res = await fetch(request);
      if (res && (res.status === 200 || res.type === "opaque")) {
        await cache.put(request, res.clone());
      }
      return res;
    } catch {
      return new Response("", { status: 503 });
    }
  }

  // fonts.googleapis.com stylesheets: stale-while-revalidate
  const networkPromise = fetch(request)
    .then(async (res) => {
      if (res && (res.status === 200 || res.type === "opaque")) {
        await cache.put(request, res.clone());
      }
      return res;
    })
    .catch(() => null);

  if (cached) {
    return cached;
  }

  const fresh = await networkPromise;
  return fresh || new Response("", { status: 503 });
}

self.addEventListener("install", (event) => {
  event.waitUntil(precacheShell());
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    (async () => {
      await cleanupOldShellCaches();
      await self.clients.claim();
    })(),
  );
});

self.addEventListener("message", (event) => {
  const data = event.data;
  if (!data || typeof data !== "object") return;

  if (data.type === "SKIP_WAITING") {
    self.skipWaiting();
  } else if (data.type === "GET_VERSION" && event.ports?.[0]) {
    event.ports[0].postMessage({ revision: SW_REVISION });
  }
});

self.addEventListener("fetch", (event) => {
  const { request } = event;
  if (request.method !== "GET") return;

  const url = new URL(request.url);
  if (url.protocol !== "http:" && url.protocol !== "https:") return;

  // Never intercept SW script, precache manifest, analytics, or live APIs
  if (url.origin === self.location.origin) {
    if (
      url.pathname === "/sw.js" ||
      url.pathname === "/precache-manifest.json" ||
      url.pathname.startsWith("/_vercel/")
    ) {
      return;
    }

    if (request.mode === "navigate") {
      event.respondWith(handleNavigationRequest(request));
      return;
    }

    if (
      url.pathname.startsWith("/audio/adhan/") &&
      url.pathname.endsWith(".mp3")
    ) {
      event.respondWith(handleAudioRequest(request));
      return;
    }

    if (
      url.pathname.startsWith("/assets/") ||
      url.pathname === "/site.webmanifest" ||
      url.pathname === "/favicon.svg" ||
      url.pathname === "/splash.css" ||
      url.pathname === "/theme-init.js"
    ) {
      event.respondWith(handleStaticAssetRequest(request));
      return;
    }

    return;
  }

  if (
    url.hostname === "fonts.googleapis.com" ||
    url.hostname === "fonts.gstatic.com"
  ) {
    event.respondWith(handleFontRequest(request, url));
  }
});
