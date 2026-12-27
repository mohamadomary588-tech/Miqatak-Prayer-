export const AUDIO_CACHE_NAME = "miqatak-audio-v1";

export function isCacheStorageSupported() {
  return typeof window !== "undefined" && "caches" in window;
}

function normalizeAudioUrl(url) {
  if (typeof window === "undefined") return url;
  const resolved = new URL(url, window.location.origin);
  return `${resolved.origin}${resolved.pathname}`;
}

export async function getCachedAudioStatus(urls = []) {
  const uniqueUrls = Array.from(new Set(urls.filter(Boolean)));
  if (!isCacheStorageSupported()) {
    return {
      supported: false,
      cachedUrls: [],
      missingUrls: uniqueUrls,
      totalBytes: 0,
    };
  }

  try {
    const cache = await window.caches.open(AUDIO_CACHE_NAME);
    const cachedUrls = [];
    const missingUrls = [];
    let totalBytes = 0;

    for (const url of uniqueUrls) {
      const key = normalizeAudioUrl(url);
      const match = await cache.match(key);
      if (match) {
        cachedUrls.push(url);
        const len = Number.parseInt(match.headers.get("content-length") || "0", 10);
        if (Number.isFinite(len) && len > 0) {
          totalBytes += len;
        }
      } else {
        missingUrls.push(url);
      }
    }

    return {
      supported: true,
      cachedUrls,
      missingUrls,
      totalBytes,
    };
  } catch {
    return {
      supported: false,
      cachedUrls: [],
      missingUrls: uniqueUrls,
      totalBytes: 0,
    };
  }
}

export async function cacheAudioTracks(
  urls = [],
  { onProgress, signal } = {},
) {
  const uniqueUrls = Array.from(new Set(urls.filter(Boolean)));
  if (!isCacheStorageSupported()) {
    throw new Error("CACHE_STORAGE_UNSUPPORTED");
  }

  const cache = await window.caches.open(AUDIO_CACHE_NAME);
  let completed = 0;
  const failed = [];

  for (const url of uniqueUrls) {
    if (signal?.aborted) {
      return {
        aborted: true,
        completed,
        total: uniqueUrls.length,
        failed,
      };
    }

    const key = normalizeAudioUrl(url);
    const existing = await cache.match(key);

    if (!existing) {
      try {
        const res = await fetch(key, { signal, cache: "no-cache" });
        const ct = (res.headers.get("content-type") || "").toLowerCase();
        if (!res.ok || res.status !== 200 || ct.includes("text/html")) {
          failed.push(url);
        } else {
          await cache.put(key, res);
        }
      } catch (err) {
        if (err?.name === "AbortError" || signal?.aborted) {
          return {
            aborted: true,
            completed,
            total: uniqueUrls.length,
            failed,
          };
        }
        failed.push(url);
      }
    }

    completed += 1;
    onProgress?.({
      completed,
      total: uniqueUrls.length,
      currentUrl: url,
    });
  }

  return {
    aborted: false,
    completed,
    total: uniqueUrls.length,
    failed,
  };
}

export async function clearAudioCache() {
  if (!isCacheStorageSupported()) return false;
  try {
    return await window.caches.delete(AUDIO_CACHE_NAME);
  } catch {
    return false;
  }
}
